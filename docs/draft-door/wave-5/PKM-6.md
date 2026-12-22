# PKM-6: The Pokémon log, written from the engine's events for both seats

Wave 5. Needs PKM-4 (merged in wave 4: every choice through `src/engine/pokemon_choices.py`) and SRV-2 (merged in wave 2: one game log, filled from engine events through each mode's `log_line`). Runs beside PKM-5 (the engine: evolution stacks, the SV pool, and every Pokémon event in the game's event log). The two units' files are disjoint, and both build to one event contract, written below and in PKM-5's brief alike. Later units that build on this one: PKM-7 (W6, the board: it mounts the kit's `ActionLog` with this unit's lines, maps their Pokémon icon keys, replays the bot's turn, and owns `src/server/modes/pkm.py` next), PKM-9 (W7, the swap). Plan: `docs/draft-door/PLAN.md` §4.7, Pokémon row PKM-6 (`PLAN.md:636`); §4.12 item 23 (`:1193`). Brief written 2026-12-14. Every line number below was read at `ce560a848` (wave 4 merged on `hd-bots`; the code is the same on `hd-w5-plan`).

## Goal

The owner asked for what happens in a game to be made clear. A person playing Pokémon cannot see the bot's turn: its whole turn resolves inside one request, and nothing of it is written to the log. The Pokémon server writes only the person's own lines, composed from the request before the engine acts (`_move_log`, `src/server/modes/pkm.py:252-323`) and written once the engine accepts (`submit_human_action`, `src/server/modes/base.py:296-365`), a knockout line read from the board after the person's own attack (`_check_and_log_kos`, `:325-338`, called at `:244-246`), and a turn line for the person's turns only (`on_human_prompt`, `:145-159`). An answered choice writes nothing (§4.12 item 23). This unit writes the log from the engine's events, for both seats, through the hook SRV-2 built for it (`ModeAdapter.log_line`, `base.py:368-376`, fed by `GameSession._drain_event_log`, `src/server/session.py:723-732`), and deletes the three request-side paths.

What a person sees. "Base" was measured at `ce560a848` by the brief writer's probe `hd/w5/_plan/pkm/probe_server_log.py` in the run's scratch folder (a person who ends every turn, against the medium bot, the seed of `tests/server/test_mode_loop.py`):

| Who | Base | After PKM-6 |
|---|---|---|
| A person watching the bot's turn | Nothing. In the probe the bot played 2 Supporters and 3 Items, benched a Basic with Nest Ball, attacked twice and knocked out the person's Active over 6 turns; the log held 6 lines, all "Turn N - Human's turn." and "Human ended their turn." | One short line per thing the bot did, stamped with the bot's seat and turn: "Turn 4: AI Opponent.", "AI Opponent played Nest Ball.", "AI Opponent benched Squirtle.", "Lapras used Splash Arch.", "Growlithe took 200 damage.", "Growlithe was knocked out." |
| A person's own move | "Growlithe attacked with Flare for 30!", written from the request | "Growlithe used Flare." and "Lapras took 30 damage.", written from what the engine did |
| A person's answer to a choice | No line | One line: "Human benched Pidgey." (Nest Ball), "Human sent out Lapras." (a promotion), "Squirtle evolved into Blastoise ex." (Rare Candy), "Lapras now holds Choice Belt." (a Tool) |
| A knockout | A line only after the person's own attack, read from the board | A line for every knockout, either seat, from the engine's `PKM_KNOCKOUT` |
| The turn line | The person's turns only | Every turn, both seats |
| Every line | Composed from the person's request; icon keys `turn`, `attack`, `play`, `cast`, `ability`, `death`, and none for a retreat | Composed from what the engine did; at most 8 words with the names the server gives ("Human", "AI Opponent", "Claude Ultra A"; PLAN §3.2 rule 7), its number in the text, the kit's icon keys where one fits and a Pokémon key otherwise |

Some lines need events the engine does not yet put into `state.event_log`: the probe `hd/w5/_plan/pkm/probe_event_log.py` (40 seeded bot games) found that an Energy attachment, a Basic benched or an evolution from the hand, a retreat, a Prize taken, a bot's promotion, a mulligan and the first player are returned by the turn and never logged. PKM-5 makes them reach the log this wave (the contract below); this unit writes their lines, tests them on events built to the contract, and marks the end-to-end tests that need PKM-5 as strict xfails. So at this unit's own head the bot's Energy attachments, benches from the hand, evolutions from the hand, retreats and Prizes still write no line, and neither do the person's own (step 3). On the merged head every one does.

What does not change: how the game plays (no engine file is edited), the answer a move gets (`(ok, reason)`), every client-state field but `game_log`, and the other modes' logs.

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN: §2.3, the row "One structured game log" (`PLAN.md:256`); §3.1, the Pokémon row (`:319`: "the bot's turn invisible and unlogged → PKM-6, PKM-7", "an answered choice writes no log line → PKM-6"); §3.2 rule 7 (`:344`, a log line); §3.3 items 2 and 3 (`:353-354`: hidden information stays hidden); §4.2 (`:416-430`): "Files", "Machine", "Proof words", "A test that fails at the base", "Recordings", "Tests a deliberate change flips", "New test files"; §4.3, the rows for `session.py`, `models.py`, `base.py` and `tests/server/test_action_result.py` (`:436-438`, `:480`); §4.7 Pokémon rows PKM-6 and PKM-7 (`:636-637`); §4.12 items 23 and 24.
- `docs/draft-door/games/pokemon.md`: §6 "What tells the player what happened" and "Missing" (`:424-446`); §7 U6 (`:559-566`) and U11 (`:602-607`).
- `docs/draft-door/games/pokemon.play.md`: breaks 2 and 6 (`:61-67`, `:88-95`), break 12's duplicate turn line (`:137-143`), "What is not clear: What the bot did" and "KOs and Prizes" (`:148-164`).
- Reports: `wave-2/reports/SRV-2.md`, "The log" (`:158-178`: `player` is the acting seat, `card_ids` lists the acting card first, a hidden card carries no name and no id); `wave-2/reports/INTEGRATION.md`, "Log units" (`:467-469`: `ActionLog` draws icon, text, then amount, so a number goes in one of them); `wave-3/reports/INTEGRATION.md`, "### PKM-6" (`:383-385`); `wave-4/reports/PKM-4.md`, "The data shape as built" (`:73-111`) and "Breaks for others" (`:232-240`); PKM-5's brief (`wave-5/PKM-5.md`), "The event contract", which is this brief's; SRV-3's brief (`wave-5/SRV-3.md`), its step 4 (a move's `log` lines written before the next push), which this unit stops using.
- The code at `ce560a848`: `src/server/modes/pkm.py` whole (450 lines); `src/server/modes/base.py:36-160` (`log_entry`, `fits_log_line`, `pipeline_log_line`) and `:296-376`; `src/server/session.py:680-732` (`get_client_state` drains the event log before it builds the state; `game_log` is the last 50 lines); `src/server/modes/scp.py:273-278` and `:513-527` (a `log_line` that finds its event's index in the log and stamps the turn the event belongs to: the model for this unit's); `src/engine/pokemon_turn.py` (who emits what, and when the session can drain: `run_turn` `:155-218`, `_run_human_turn` `:254-277`); `src/engine/pokemon_combat.py:89-177`, `:296-501`; `src/cards/pokemon/sv_starter.py:86-605` (the Trainers' events); `src/engine/pokemon_status.py:102-196`; `frontend/src/components/draft/ActionLog.tsx:34-72` (the kit's icon keys and its `icons` prop); `frontend/src/components/game/shared/gameLogShared.ts:14-75` (today's Pokémon log panel picks a glyph from `event_type`); `tests/test_pokemon_server.py` whole; `tests/server/test_action_result.py:25-100`; `tests/test_pokemon_choices_server.py:58-140`, `:350-420` (how a server test drives a person's choice and scripts the bot's turn).

## Files you own

From the plan's row:

- `src/server/modes/pkm.py`: `log_line`, and the deletions of steps 2 and 3.
- New `src/server/modes/pkm_log.py`: the templates.
- New `tests/test_pokemon_log.py`.

Beyond the row: `tests/test_pokemon_server.py`, only if one of its tests reads a line this unit changes (its two log tests read `event_type` `"attack"` and `"turn_start"`, which this unit keeps, so no edit is expected); and your report, `docs/draft-door/wave-5/reports/PKM-6.md`. No other wave-5 unit owns either.

## Scope against the plan's row

- **The engine's events are PKM-5's.** The row says an event the engine does not emit goes to this unit's report, since `pokemon_turn.py` is PKM-5's this wave. PKM-5's brief takes that emission on, in its own files, to one contract that both briefs carry. This unit writes a template for every row of the contract, proves each on events built to it, and proves end to end what reaches the log at the base (a trainer played, an attack, damage, a knockout, a heal, a switch, a Nest Ball bench, a Rare Candy evolution, a Tool attached, a person's promotion, the turn). The end-to-end tests of the rest are strict xfails naming PKM-5, which the wave's integration turns into plain tests on the merged head (PLAN §4.2, "Tests a deliberate change flips").
- **Step 3 depends on PKM-5.** It deletes the request-built lines of the four moves whose events reach the log only through PKM-5: a Basic from the hand, an evolution from the hand, an Energy attached, a retreat. It is one commit, so that the wave's integration can revert it alone if PKM-5 does not merge this wave. Keeping those lines past PKM-5 would write each such move twice.
- **Added: one line for a run of Prizes or Energy discards.** An ex's knockout takes two Prize cards and Twin Cannons discards two Energy, each one event per card (contract). Two lines for one thing crowd the six lines the log shows at rest (§3.2 rule 7).
- **The turn line comes from `TURN_START`**, for both seats, so `on_human_prompt`'s whole-log search (PKM-3's fix for the duplicate line) goes with it.

## Decided by the checker

The wave-5 checker (2026-12-14) decided these; PLAN §4.13 is the record. They override anything else in this brief.

- **If PKM-5 does not merge in this wave,** the wave's integration reverts your step 3 commit. Name it in the commit message, as step 3 says.
- **`tests/server/test_action_result.py`'s two ids** stay with the wave's integration, with the expectation under "Tests your change flips".

## Do not touch

- Every engine and card file: `src/engine/pokemon_*.py`, `src/cards/pokemon/**` (PKM-5's this wave, or no owner). If a line needs an event or a payload key the contract does not give, report it; do not add it.
- `src/server/modes/base.py`, `src/server/models.py`, `src/server/routes/*.py` (SRV-3), `src/server/session.py` (MTG-9), `src/engine/mode_adapter.py` (SRV-3), `src/engine/types.py` (no unit).
- `frontend/**`: the board and its log panel are PKM-7's. No client file changes; today's panel reads `text` and `event_type`, which this unit keeps meaningful.
- `tests/server/**` (shared; `tests/server/test_action_result.py` is flipped, see "Tests your change flips"), `tests/server/snapshot_recorder.py` (SRV-3), every fixture under `tests/fixtures/`, `tests/test_pokemon_event_log.py` and every other Pokémon test file PKM-5 lists.
- `prompts/**`, Beyond Ravnica, `CLAUDE.md`.

## The event contract (shared with PKM-5)

What the Pokémon engine puts into `state.event_log` once PKM-5 is merged. This unit writes one template per row and builds its tests to these keys. A row it cannot write a line from is reported, not worked around.

| Event | Payload keys | Made by (at `ce560a848`) | In the log at the base | After PKM-5 |
|---|---|---|---|---|
| `TURN_START`, `TURN_END` | `player`, `turn_number` | `_emit_turn_start`, `_emit_turn_end` (`pokemon_turn.py:952-980`) | yes | yes |
| `PKM_SETUP` | `first_player`, `second_player` | `setup_game` (`pokemon_turn.py:136-142`) | no | yes, before `GAME_START` |
| `PKM_MULLIGAN` | `player`, `mulligan_number` | `_check_mulligan` (`:816-819`) | no | yes |
| `PKM_PROMOTE_ACTIVE` | `player`, `pokemon_id`, `reason: "opening"` | new: the opening (step 2) | — | one per seat |
| `PKM_PLAY_BASIC` | `player`, `pokemon_id`, `pokemon_name`, `reason: "opening"` | new: the opening (step 2) | — | one per benched Basic |
| `PKM_PLAY_BASIC` | `player`, `pokemon_id`, `pokemon_name` | `_play_basic` (`:338-346`); Nest Ball (`sv_starter.py:133-136`); Artazon (new) | Nest Ball's yes; from the hand no | yes |
| `PKM_EVOLVE` | `pokemon_id`, `from_name`, `to_name`, `player`, and `via: "Rare Candy"` for Rare Candy | `evolve_pokemon` (`:436-445`); Rare Candy (`sv_starter.py:384-394`) | Rare Candy's yes; from the hand no | yes |
| `PKM_ATTACH_ENERGY` | `player`, `energy_id`, `target_id`, `energy_type` | `PokemonEnergySystem.attach_energy` (`pokemon_energy.py:72-81`), through `_attach_energy` (`pokemon_turn.py:447-451`); Psychic Embrace (new, from the discard pile) | no | yes |
| `PKM_PLAY_ITEM`, `PKM_PLAY_SUPPORTER`, `PKM_PLAY_STADIUM` | `player`, `card_id`, `card_name` | `_play_trainer` (`:486-498`) | yes | yes |
| `PKM_ATTACH_TOOL` | `tool_id`, `holder_id`, `holder_controller`, `source` | `attach_tool` (`_tool_helpers.py:83-93`) | yes | yes |
| `PKM_DETACH_TOOL` | `tool_id`, `former_holder_id`, `reason` | `handle_knockout` (`pokemon_combat.py:356-367`) | yes | yes |
| `PKM_RETREAT` | `player`, `retreated_id`, `promoted_id` | `_retreat` (`pokemon_turn.py:654-662`) | no | yes |
| `PKM_DISCARD_ENERGY` | `pokemon_id`, `energy_id` (one per card) | `discard_energy` (`pokemon_energy.py:199-206`), for a retreat's cost and an attack's discard | no | yes |
| `PKM_SWITCH` | `player` (the seat whose Active changes), `old_active`, `new_active` | Switch, Boss's Orders (`sv_starter.py:416-420`, `:499-503`) | yes | yes |
| `PKM_PROMOTE_ACTIVE` | `player`, `pokemon_id`, `reason: "knockout"`; with no Pokémon to promote only `player`, `reason` | `_place_promoted` (`pokemon_combat.py:427-434`), `_promote` (`:411`) | a person's answer yes; a bot's, or one with a single Benched Pokémon, no | yes |
| `PKM_USE_ABILITY` | `player`, `pokemon_id`, `ability_name`; a Stadium's use: `player`, `stadium_id`, `ability_name` | `_use_ability` (`pokemon_turn.py:679-690`); a Stadium's use (new) | yes | yes |
| `PKM_ATTACK_DECLARE` | `attacker_id`, `attack_name`, `attack_index`, `targets` | `declare_attack` (`pokemon_combat.py:122-139`) | yes | yes |
| `PKM_COIN_FLIP` | `result`, `reason`, `pokemon_id` | Confusion (`:105-113`); Thunder Shock (new, `reason: "Thunder Shock"`) | yes | yes |
| `PKM_PLACE_DAMAGE_COUNTERS` | `pokemon_id`, `count`, `total_counters` | `place_damage_counters` (`:220-242`); Heat Tackle, Aura Sphere, Psychic Embrace (new) | yes | yes |
| `PKM_HEAL` | `pokemon_id`, and `hp_healed` (`heal`, `:255-265`) or `amount` (Potion, `sv_starter.py:578-581`; Giant Bloom, new) | as named | yes | yes |
| `PKM_APPLY_STATUS` | `pokemon_id`, `condition` | `apply_status` (`pokemon_status.py:56-63`): Icy Wind, Thunder Shock (new) | none in served play | yes |
| `PKM_CHECKUP_POISON`, `PKM_CHECKUP_BURN` | `pokemon_id`, `counters`, `total_counters` | `run_checkup` (`pokemon_status.py:119-149`) | yes | yes |
| `PKM_CHECKUP_SLEEP` | `pokemon_id`, `flip_result` | `run_checkup` (`:162-177`) | yes | yes |
| `PKM_CHECKUP_PARALYSIS` | `pokemon_id` (every checkup while Paralyzed; not whether it was cured) | `run_checkup` (`:179-196`) | yes | yes |
| `PKM_KNOCKOUT` | `pokemon_id`, `owner`, `prize_count`, `was_active` | `handle_knockout` (`pokemon_combat.py:316-328`) | yes | yes |
| `PKM_TAKE_PRIZE` | `player` (the taker), `card_id` (hidden: never shown), `prizes_remaining` (one per Prize card) | `_take_prizes` (`:492-499`) | no | yes |
| `PKM_PRIZE_TAX` | `player`, `absorbed`, `remaining_tax` | `_take_prizes` (`:462-469`), Beyond Ravnica only | no | yes |
| `PKM_REVEAL` | `player`, `result`, and per result: `professors_research_partial_draw` (`requested`, `available`), `ultra_ball_no_basic_in_deck`, `rare_candy_no_target` | Professor's Research, Ultra Ball, Rare Candy (`sv_starter.py:74-82`, `:223-226`, `:335-338`) | yes | yes |
| `PKM_REVEAL` | `player`, `result: "ultra_ball_discard"`, `card_ids` (the two discards, public) | new: Ultra Ball's discard answer | — | yes |
| `PKM_REVEAL` | `player`, `result: "ultra_ball_search"`, no card (the card is hidden) | new: Ultra Ball's search answer when a Pokémon is found | — | yes |
| `PKM_REVEAL` | `player`, `result: "super_rod"`, `card_ids` (from the public discard pile) | new: Super Rod's answer when it returns at least one card | — | yes |
| `DRAW` | `player`, `count`, and what the pipeline adds | the turn's draw, Professor's Research, Judge (new) | yes | yes |
| `GAME_START` | `players` | `setup_game` (`:144-151`) | yes | yes |

Left out, and why: `PLAYER_LOSES` from a deck-out (`pokemon_turn.py:234-241`) stays returned only, since the pipeline has a handler for it (`pipeline/handlers/__init__.py:115`) and the end screen names the cause; the checkup's Burn flip and its status removals (`pokemon_status.py:151-160`, `:193-195`) stay unlogged, since that file is not this unit's and no served card burns or paralyzes. `PKM_REMOVE_STATUS` from an evolution or a retreat stays unlogged.

## The lines

`log_line(session, event)` in `pkm.py` finds the event's index in `state.event_log` (as `scp.py:516-519` does) and hands the event, the log and the index to `pkm_log.pokemon_line(state, names, log, index) -> Line | None`, where `Line` is a frozen record of `text`, `icon`, `event_type`, `card_ids` and `player`. `log_line` builds the entry with `log_entry` (`base.py:36-56`) and sets its `turn` to the turn the event belongs to. `pkm_log.py` imports nothing from the server but `fits_log_line` (`base.py:63-65`), so its templates are tested on a bare state.

The rules every line keeps:

- **At most 8 words** (§3.2 rule 7; `fits_log_line`). Each template has a short form, used when the full form is over 8 words with the seat's name; the test runs every template with the names the server gives ("Human", "AI Opponent", "Claude Ultra A").
- **Its number in the text, never in `amount`** (`amount` stays `None`), so the kit's icon-text-amount row never prints a number twice.
- **`player` is the acting seat** (SRV-2's rule): the payload's seat for `PKM_SETUP` (the first player), `PKM_MULLIGAN`, the opening, a promotion and a Prize taken; for every other line, the seat whose turn it is, read from the nearest `TURN_START` at or before the event (`scp.py:273-278`). The kit replays a line whose `player` is not the viewer as new (`ActionLog`), so a person's own promotion during the bot's turn is not replayed back to them.
- **`turn`** is the `turn_number` of that `TURN_START`, 0 before the first turn. The session drains the log when it builds a state, which after the bot's turn is already the person's turn (`base.py:47-56` stamps the turn of the drain).
- **Hidden cards stay hidden** (§3.3 item 2): no line names, and no `card_ids` holds, a card drawn, a Prize card taken, the card Ultra Ball's search found or a mulligan's hand. The log is one list for both seats.
- **Names** come from the payload where it carries one (`pokemon_name`, `card_name`, `from_name`, `to_name`, `attack_name`, `ability_name`), else from the object's name when the line is written. A Pokémon that evolves later in the same drain then shows its new name in an earlier line: report how often the recorded game meets it.
- **A run** of consecutive `PKM_TAKE_PRIZE` events of one taker, or `PKM_DISCARD_ENERGY` events of one Pokémon, writes one line, from the run's last event (read the neighbours by index). A run is made inside one synchronous engine call (`_take_prizes`, `discard_energy`), so no drain falls inside it.
- **Never raise.** An event whose object is gone or whose payload lacks a key writes no line.

| Event | Text (short form after the arrow) | `icon` | `event_type` | `card_ids` |
|---|---|---|---|---|
| `TURN_START` | `Turn {n}: {seat}.` | `turn` | `turn_start` | — |
| `PKM_SETUP` | `{seat} goes first.` | `turn` | `setup` | — |
| `PKM_MULLIGAN` | `{seat} took a mulligan.` | `draw` | `mulligan` | — |
| `PKM_PROMOTE_ACTIVE`, `reason` "opening" | `{seat} opened with {name}.` | `play` | `opening` | the Pokémon |
| `PKM_PLAY_BASIC` (not the opening's) | `{seat} benched {name}.` | `play` | `play_basic` | the Pokémon |
| `PKM_EVOLVE` | `{from} evolved into {to}.` | `evolve` | `evolution` | the Pokémon |
| `PKM_ATTACH_ENERGY` | `{seat} attached {energy} to {target}.` → `{seat} attached {energy}.` | `energy` | `energy` | the Energy, the Pokémon |
| `PKM_PLAY_ITEM`, `_SUPPORTER`, `_STADIUM` | `{seat} played {card}.` | `cast` | `trainer` | the card |
| `PKM_ATTACH_TOOL` | `{holder} now holds {tool}.` | `play` | `tool` | the Tool, the holder |
| `PKM_DETACH_TOOL`, `reason` not "knockout" | `{tool} was discarded.` | `discard` | `tool` | the Tool |
| `PKM_RETREAT` | `{old} retreated for {new}.` | `retreat` | `retreat` | both Pokémon |
| `PKM_SWITCH` | `{new} is now {seat}'s Active.` → `{new} is now Active.` | `retreat` | `switch` | the new Active |
| `PKM_PROMOTE_ACTIVE`, `reason` "knockout", with `pokemon_id` | `{seat} sent out {name}.` | `play` | `promote` | the Pokémon |
| `PKM_USE_ABILITY` | a Pokémon's: `{pokemon} used {ability}.`; a Stadium's: `{seat} used {ability}.` | `ability` | `ability` | the Pokémon or the Stadium |
| `PKM_ATTACK_DECLARE` | `{attacker} used {attack}.` | `attack` | `attack` | the attacker |
| `PKM_PLACE_DAMAGE_COUNTERS` | `{pokemon} took {count × 10} damage.` | `damage` | `damage` | the Pokémon |
| `PKM_HEAL` | `{pokemon} healed {hp_healed or amount}.` | `heal` | `heal` | the Pokémon |
| `PKM_APPLY_STATUS` | `{pokemon} is now {Condition}.` | `status` | `status` | the Pokémon |
| `PKM_COIN_FLIP` | `{pokemon} flipped {heads or tails}.` | `coin` | `coin_flip` | the Pokémon |
| `PKM_CHECKUP_POISON`, `_BURN` | `{pokemon} took {counters × 10} from Poison.` (or Burn) | `damage` | `checkup` | the Pokémon |
| `PKM_CHECKUP_SLEEP` | heads: `{pokemon} woke up.`; tails: `{pokemon} is still Asleep.` | `status` | `checkup` | the Pokémon |
| `PKM_KNOCKOUT` | `{pokemon} was knocked out.` | `death` | `ko` | the Pokémon |
| a run of `PKM_TAKE_PRIZE` | `{seat} took {k} Prize(s), {left} left.` → `{seat} took {k} Prize(s).` | `prize` | `prize` | — |
| a run of `PKM_DISCARD_ENERGY` | `{pokemon} discarded {k} Energy.` | `discard` | `discard` | the Pokémon |
| `PKM_REVEAL` `professors_research_partial_draw` | `{seat} drew only {available}.` | `draw` | `reveal` | — |
| `PKM_REVEAL` `ultra_ball_no_basic_in_deck` | `Ultra Ball found no Pokémon.` | `cast` | `reveal` | — |
| `PKM_REVEAL` `rare_candy_no_target` | `Rare Candy evolved nothing.` | `cast` | `reveal` | — |
| `PKM_REVEAL` `ultra_ball_discard` | `{seat} discarded {a} and {b}.` → `{seat} discarded 2 cards.` | `discard` | `reveal` | the two cards |
| `PKM_REVEAL` `ultra_ball_search` | `{seat} took a Pokémon from the deck.` | `draw` | `reveal` | — |
| `PKM_REVEAL` `super_rod` | `{seat} shuffled {k} cards into the deck.` | `discard` | `reveal` | — (the cards are in the deck now) |
| `TURN_END`, `GAME_START`, `DRAW`, `PKM_PRIZE_TAX`, `PKM_REMOVE_STATUS`, `PKM_CHECKUP_PARALYSIS`, the opening's `PKM_PLAY_BASIC`, a knockout's `PKM_DETACH_TOOL`, a `PKM_PROMOTE_ACTIVE` with no Pokémon, any other kind or `PKM_REVEAL` result | no line | | | |

The wording is yours within these rules; tests check the event kind, the seat, the turn, the card ids, the word count and that no number is doubled, and the text only where a sentence names what happened (a Pokémon's name, a count). The icon keys `evolve`, `energy`, `retreat`, `status`, `coin` and `prize` are not in the kit's `LogIconKey` list (`ActionLog.tsx:35-47`); PKM-7 maps them through `ActionLog`'s `icons` prop (`:70-71`), as CATS-8 and SCP-5 do, so no kit file changes. List them in the report. `event_type` keeps today's names where they exist (`turn_start`, `attack`, `trainer`, `evolution`, `energy`, `play_basic`, `ability`, `ko`), so today's log panel (`gameLogShared.ts:14-75`) and `tests/test_pokemon_server.py` read them as before.

## Change

Do the steps in this order and commit each green step on its own.

### Step 0. Reproduce at the base (no commit)

1. Test sets, kept for later comparison. Measured by the brief writer at `ce560a848`, `PYTHONPATH=.`:
   - Set A: `python3 -m pytest -q -p no:cacheprovider tests/test_pokemon*.py tests/test_card_fire_debug.py tests/test_beyond_ravnica_full.py tests/test_trace_markers.py tests/ai/pokemon` → `371 passed, 7 xfailed`.
   - Set B: `python3 -m pytest -q -p no:cacheprovider tests/server/test_action_result.py tests/server/test_mode_loop.py tests/server/test_game_log.py tests/test_match_replay.py tests/test_mode_adapter_dead_llm.py tests/test_non_mtg_mode_health.py tests/test_phase4_routes.py tests/test_brv_gap_v3.py tests/test_brv_spice_v1.py tests/test_brv_spice_v2.py tests/test_beyond_ravnica.py tests/test_beyond_ravnica_depth.py` → `152 passed, 7 xfailed`.
   - `scripts/ci_quick.sh --base ce560a848 pokemon`: keep its last lines.
2. `ruff check --isolated --select F --output-format concise src/server/modes/pkm.py tests/test_pokemon_server.py`: keep the count.
3. `PYTHONHASHSEED=0 python3 -m tests.server.snapshot_recorder pokemon --out <scratch>/pokemon.base.json`. It must equal `load_fixture("pokemon")` (116 snapshots).
4. Copy the brief writer's probes `probe_server_log.py` and `probe_event_log.py` from `hd/w5/_plan/pkm/` into your scratch folder (never import them) and run each with `PYTHONHASHSEED=0 PYTHONPATH=.`. At `ce560a848`: `probe_server_log.py` stops at turn 6 (the game ended: the person, who never benches, lost the Active) with `game_log lines: 6`, the three "Turn N - Human's turn." and three "Human ended their turn." lines, while the event log held `PKM_PLAY_SUPPORTER` 2, `PKM_PLAY_ITEM` 3, `PKM_PLAY_BASIC` 1, `PKM_ATTACK_DECLARE` 2, `PKM_PLACE_DAMAGE_COUNTERS` 2, `PKM_KNOCKOUT` 1; `probe_event_log.py` gives the kinds returned and never logged (the Goal's paragraph).
5. Reproduce the open items: a person's Nest Ball answered through `/choice` writes no line; a person's promotion writes no line; the bot's attack and knockout write no line; a person's attack writes "… attacked with … for …!", and a knockout line is read from the board only after it.

### Step 1. Tests first

Write `tests/test_pokemon_log.py` (Proofs 1 to 4) and run it at the base. Build a real session with `tests.server.test_mode_loop.new_match("pokemon")` and its `wait_for_human_turn`; script the bot's turn as `tests/test_pokemon_choices_server.py:350-390` does (patch `PokemonAIAdapter.take_turn` to play through `apply_pokemon_action`); answer a person's choice through `session.handle_choice` or the `submit_choice` route. For the template tests, append events built to the contract (a `TURN_START`, then the event) to `session.game.state.event_log` and read `session.get_client_state(human).game_log`. Import nothing the base lacks (not `pkm_log`): each test must fail at the base on its own assertion. Copy the small helpers you need; do not import another test file's private names. Commit the tests with the step that makes them pass.

### Step 2. The log from the engine's events

1. Write `src/server/modes/pkm_log.py` as "The lines" says: the templates, the run rule, the seat and turn rule.
2. `PokemonModeAdapter.log_line` (`pkm.py`) as "The lines" says.
3. Delete `_check_and_log_kos` (`:325-338`) and its call (`:244-246`), the `on_human_prompt` override (`:145-159`; the base's does nothing), `add_log` (`:340-348`), `_line` and `_ICONS` (`:22-33`).
4. `_move_log` (`:252-323`) keeps only the lines of the four moves whose events reach the log through PKM-5 (a Basic from the hand, an evolution from the hand, an Energy attached, a retreat); every other line it writes today (End Turn, an attack, a Trainer, an Ability) is gone, since its event writes it now.
5. Commit.

### Step 3. The four request-built lines go (depends on PKM-5; one commit)

Delete `_move_log` and pass no `log` to `submit_human_action` (`:241-242`). At this unit's head those four moves of the person then write no line until PKM-5's events reach the log; on the merged head each is written once, from its event. Say in the commit message that it is the commit to revert if PKM-5 is not merged in this wave. Commit.

### Step 4. The recording and the suite (no commit of a recording)

Below, "Recordings" and Proofs 9 and 10.

## Open items the planner gave this unit

Reproduce each at your base before you change anything (step 0.5).

| Item | Found by | Where now | Step |
|---|---|---|---|
| An answered Pokémon choice writes no log line: the promotion, Nest Ball's target, Ultra Ball's discards and search, the Rare Candy pair, Super Rod's picks, a Tool's holder, the opening (§4.12 item 23) | PKM-4 | no line anywhere; the events are in the contract | 2 (Ultra Ball, Super Rod and the opening through PKM-5's events) |
| `_check_and_log_kos` writes knockout lines from the board, not from events; the bot's turn writes no line (wave-3 integration, "### PKM-6") | PKM-3 | `pkm.py:244-246`, `:325-338` | 2 |
| A log line's number goes in its text or its `amount`, not both (wave-2 integration, "Log units") | FE-1 | the templates | 2 |

## Proofs

Each is a command and what its output must show. Run from your worktree root with `PYTHONPATH=.`. "Base run" is PLAN §4.2's: `git diff ce560a848..HEAD -- src/server/modes/pkm.py src/server/modes/pkm_log.py | git apply -R`, run the test file, then `git checkout -- src/server/modes/pkm.py` (the reversal removes the new `pkm_log.py`; restore it from your commit). Each regression test must fail at the base on its own assertion, never on an import.

1. **The templates** (`tests/test_pokemon_log.py`): for every row of "The lines", one test on an event built to the contract in a real session's event log: its text (where a sentence names something), `icon`, `event_type`, `player`, `turn` and `card_ids`; at most 8 words with each of the three seat names; `amount` is `None`. The rows with no line write none. A run of two `PKM_TAKE_PRIZE` writes one line naming 2; a run of two `PKM_DISCARD_ENERGY` writes one line naming 2; two Prizes taken by two knockouts in one move write two lines. An event with a missing object or key writes none and raises nothing. At the base every test that expects a line fails (the base's `log_line` writes none).
2. **End to end at this unit's head** (regression tests; each fails at the base on its assertion):
   - the bot's scripted turn plays a Trainer, attacks and knocks out the person's Active, with two Pokémon on the person's Bench (so the promotion is asked; one with a single Benched Pokémon resolves at once and reaches the log only through PKM-5): the person's state holds, with the bot as `player` and the bot's turn as `turn`, the bot's turn line, the Trainer's line, the attack's, the damage's and the knockout's, in that order; then the person's promotion, answered through the route, writes "… sent out …" with the person as `player`.
   - a person's Nest Ball, Rare Candy, Switch, Potion and a Tool, each answered through the route, write their answer's line once.
   - the bot's own Nest Ball benches a Basic: one "… benched …" line, the bot as `player`.
   - over three turns, one turn line per turn, for each seat.
   - a refused attack writes no line (as `tests/test_pokemon_server.py:55-84` checks today).
   - the person's attack writes "{attacker} used {attack}." and the damage line, and no "attacked with".
3. **The merged head** (strict xfails, `reason="PKM-5 puts <kind> in the game's event log (wave 5)"`, each passing once PKM-5 is merged): the bot's Energy attachment, Basic from the hand, evolution from the hand and retreat; the person's same four moves; the Prizes after a knockout (one line); a bot's promotion; the opening (one line per seat, after both have chosen); the first player; Ultra Ball's discards and its search (the search's line names no card); Super Rod. Run them at your head: each `XFAIL`, none `XPASS`. If PKM-5's branch is committed when you finish, merge it into a scratch worktree and run them there: each must pass; report it.
4. **Hidden cards.** (a) The template tests of `DRAW`, `PKM_MULLIGAN`, a run of `PKM_TAKE_PRIZE` and the `ultra_ball_search` result: no line, or a line with empty `card_ids` that names no card. (b) Over a seeded person-against-bot game played to its end (the person ends each turn and answers each choice with its first options), a collector set as `session.on_state_change` (`broadcast_state`, `base.py:163-169`, calls it with every state it sends) checks each line in the first state that holds it: every id in its `card_ids` is then in play, attached to a Pokémon in play, in a discard pile or in the Stadium zone. At the base the log holds the person's own lines only, which pass; say so in the test's docstring.
5. **Nothing deleted has a caller.** `git grep -n -E "_check_and_log_kos|_move_log" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests` prints nothing. `git grep -n -E "def (on_human_prompt|add_log)|_ICONS" HEAD -- src/server/modes/pkm.py` prints nothing.
6. **Lint.** `ruff check --isolated --select F` over `pkm.py`, `pkm_log.py` and `tests/test_pokemon_log.py`: no finding beyond the base's count.
7. **Pokémon tests, three runs.** Sets A and B of step 0, three times each at your head: the base counts plus your new tests, less the two flips below; no test varying between runs. `scripts/ci_quick.sh --base ce560a848 pokemon`: green, or failing only where the base fails and on the two flips; if it escalates to a full run, suite_diff is the proof.
8. **Imports.** `python3 -c "import src.server.main"` exits 0.
9. **The recording** (below): only `game_log` differs.
10. **suite_diff** (PLAN §2.1), with the base files the run's prompt names (at the time of writing, `hd/base5/base.xml` and `hd/base5/base_direct.txt` in the run's scratch folder, made at `ce560a848` by `hd/remote_suite.sh`: `249 failed, 16693 passed, 216 skipped, 158 xfailed`). The differences are your new ids (passed, and the strict xfails as xfailed), `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[pokemon]` and the two ids of "Tests your change flips" (passed → failed, on purpose), each with its cause. Rerun every other differing id twice at the base and twice at your head; one that changes between runs of one commit is flaky and does not count.

## Tests your change flips

`tests/server/test_action_result.py::test_the_answer_is_the_engines[taken]` and `[not-reporting]` (`:74-90`), passed → failed, from step 2. They drive a Pokémon session whose stubbed turn manager applies no move and expect the attack's request-built line when the answer is ok. Now a line comes only from what the engine did, and the stub does nothing. The file is shared and no wave-5 unit owns it (PLAN §4.3), so do not edit it. The expectation they should hold, for the wave's integration: with the Pokémon stub, `logged` is `False` in all four cases; the contract that a move's `log` lines are written only when the engine answers ok is proved on a mode that still passes them (`src/server/modes/mc.py:118`, `finance.py:197` or `ygo.py:158`). Name both ids, the commit and this expectation in your report.

## What must not change

- No engine or card file changes, so every game plays as at the base, seed for seed.
- The answer a move or a choice gets, and every client-state field other than `game_log`.
- The other nine modes' logs and recordings.
- `PokemonSeatBots`, `get_human_choice`, `handle_action`'s request mapping and `client_fields` (`pkm.py:45-143`, `:161-240`, `:350-450`), beyond the two lines of step 3.

## Recordings

`tests/fixtures/client_state/pokemon.json.gz` records one seeded person-against-bot game (116 snapshots), and this unit changes its `game_log` on purpose. Record at your base and after steps 2 and 3, with the recorder at your base (SRV-3 edits it this wave): `PYTHONHASHSEED=0 python3 -m tests.server.snapshot_recorder pokemon --out <scratch>/pokemon.<step>.json`; record your head twice (byte-identical). Compare each with the one before it, path by path. Every difference must be under `game_log`: the bot's lines appear, the person's lines change wording and stamps, the turn lines appear for both seats. A difference anywhere else is a fault of this unit: find it before going on. For each step, run a counterfactual (reverse `pkm.py` and `pkm_log.py` to the previous step, record, show it equals the previous recording, restore). Report the line count at the end of the recorded game, at the base and at your head, and how many lines name a Pokémon by a name it had only later (the "Names" rule). Do not commit a recording; list the id as changed on purpose. The wave's integration re-records it once on the merged head, with PKM-5's play and events (PLAN §4.2).

## Rules every wave-5 unit follows

- **Base.** The wave-5 base commit the coordinator names: wave 4 merged on `hd-bots`, `ce560a848`, where this brief's line numbers were read. Work in your own git worktree; its sparse checkout includes `src tests frontend/src scripts docs data prompts .claude`. Never work in the coordinator's `hd-bots` checkout, where two servers run.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, reports and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green step in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. `git checkout -- <files>` only to restore files after a base run or a counterfactual.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Keep no alias for a deleted name.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Start no tournament, no ladder and no long-lived server; the probes and the seeded games take seconds; run them at `nice -n 19`. Never stop a process by pattern.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). A bug this brief does not name: reproduce it, report it, and fix it only if it is in a file you own and the fix is small.
- **Deleting a name.** First `git grep -n "<name>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests`. A hit in a file you do not own stops that deletion; report it.
- **suite_diff on one machine.** Make your head's files with the script the base was made with, after your last commit: `SUITE_TOOLS=<scratch>/hd/base5 <scratch>/hd/remote_suite.sh <your worktree> <your scratch folder> after`, then `python3 scripts/safety/suite_diff.py`. Compare a Linux run only with a Linux run, a Mac run only with a Mac run. Write no host name into the repository.
- **The repository is public.** Commit no key, no token, no host name and no absolute path from this machine. Scratch scripts, XML and recordings go in your scratch folder (`hd/w5/PKM-6/`; the run's prompt gives its full path), outside the repository.

## Return

- The commit hashes in order, one line each, with the step each one is; mark step 3's commit as the one to revert if PKM-5 is not merged.
- The files changed or added, with the lines added and removed.
- The lines as built: the table of "The lines" with each template's full and short form and its icon key, marking any row built otherwise, and why; the Pokémon icon keys PKM-7 must map.
- Each proof: the command and the last lines of its output, with the base run beside the head run for every regression test; the strict xfails' list and, if you could merge PKM-5 in scratch, their result there.
- Each open item's reproduction at the base and its test passing at your head.
- The recording: every difference under `game_log`, per step, with its counterfactual; the line counts; the "Names" count.
- Every test id added or changed in outcome, with the reason; the two flips with their expectation.
- What this brief asked that you did not do, and why.
- Breaks for others, one line each with its next owner. Include at least: the Pokémon icon keys and the bot's paced replay (PKM-7); "No pending action expected" for a move sent while the person's choice is open (PKM-7, §4.12 item 24); any contract row whose event or key you found missing or different in PKM-5's brief or code (PKM-5, or the wave's integration); a line a person needs that no event allows (its owner).
