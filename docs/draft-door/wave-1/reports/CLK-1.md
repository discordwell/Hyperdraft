# CLK-1 report: Clankers client, honest states

Branch `hd-w1/CLK-1`, base `7fdc571e67599f7c97b07503807635ac48429d84`. Brief: `docs/draft-door/wave-1/CLK-1.md`.

## What a player sees now

- **No match.** `/clankers` or a game link with no match in this browser shows "No Clankers match is open in this browser." and a **Back to Draft** link. The fake Iron Frame board is gone. While the first state is on its way, the page says "Connecting to the match…". If the socket reports an error (for example "Match not found"), the page shows that error with the same link.
- **Game over.** When the server's top-level `is_game_over` is true, an end box shows "You won", "You lost" or "Draw", both workshops' integrity, and **Back to Draft**.
- **One set of numbers.** A chassis shows one power/integrity, the server's effective numbers. The second line, which the client summed itself, is gone. A real bot robot (Crowd Marcher 3/3 with Hum-Lance and Wired Toolkit) shows the server's 6/4. The base showed 6/4 and also 8/5. A solo part shows the server's numbers, not a fixed 1/1 with "*bonus only when attached".
- **Maximum and cost only when the server sends them.** Integrity shows a maximum and a bar only when the server sends `workshop_integrity_max`. The server does not send it today, so the board shows the number alone instead of the invented `max(hp, 25)`. A cost chip shows only when the server sends a cost. The server sends none for cards on the floor or for structures, so those no longer read 0.
- **Core ability.** The Core panel shows the Core's ability, from the server's `core.text`.
- **Deathclock.** The deathclock banner gives the damage of the next tick, 2 × 2^ticks. The base showed 2^ticks: 8 where the engine deals 16.
- **Pass in every phase.** On the viewer's turn there is a pass button in every phase. It reads "pass" in Assemble and Combat and "end turn" in Reassemble. Combat with no unit that can attack no longer locks the game. A damaged, untapped chassis now gets an ATTACK button.
- **Refusals.** A refused action shows the server's reason in an alert at the bottom of the screen, for example "Card not in your hand", "Not your turn to act" or "Game is finished". The alert has a dismiss button and clears on the next action.
- **Text.** The `?` rules sheet says what the game does now (see the table at the end). Three false hover texts are corrected: "Burn leftover Compute" and "End-of-turn triggers" on the phase strip, and "earned by destroying parts" on the scrap counter.

## Commits

1. `a7bf99b0be1839a2ea98a358dfe32078cf2de59a` fix(clankers): the board shows only the server's state
2. `dfeb08a371eff3dc7e5eee887326fe9bc861cc1d` test(clankers): pin the deathclock's next damage on the board; match pass by a pattern the base shares
3. `c1311a7120866389f2871ba8c11280d1ed34db12` docs(clankers): the rules sheet says what the game does now
4. This report.

## Files changed (lines added / removed)

| File | + | − |
|---|---|---|
| `frontend/src/hooks/useClankersGame.ts` | 110 | 417 |
| `frontend/src/hooks/useClankersGame.test.ts` | 99 | 60 |
| `frontend/src/games/clankers.tsx` | 150 | 197 |
| `frontend/src/games/clankers.test.tsx` (new) | 253 | 0 |
| `frontend/src/data/rulesSheets/clankers.md` | 24 | 8 |
| `docs/draft-door/wave-1/reports/CLK-1.md` (new) | this file | |

The hook's mock fixture (`makeMockState`, `getMockState`, `mockStateRef`, the mock dispatch) and the board's boot screen with its rotating quips are deleted. With the mock gone, the boot screen was the only thing left to show while loading, and the plan rules out decorative quips. Fields that only the mock filled are deleted too: `display_name`, `archetype`, `keywords`, `is_attacking`, `blocking` and `ClankersCore.passive`. The unused `oilSlick` colour and the unused keyframes are deleted as well.

## Proofs

Scratch folder: `/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/hd/w1/CLK-1/` (written as `$S` below).

1. **The touched tests pass at the head.** These are the vitest tests on `projectClankersState`, and on `ClankersBoardInner` reached through `ClankersGame`, the game store and `useClankersGame`. Only the socket is stubbed and only the action endpoint is mocked.
   `cd frontend && npx vitest run src/hooks/useClankersGame.test.ts src/games/clankers.test.tsx`
   ```
   ✓ src/hooks/useClankersGame.test.ts (12 tests)
   ✓ src/games/clankers.test.tsx (11 tests)
   Test Files  2 passed (2)
        Tests  23 passed (23)
   ```
   The brief's five checks are covered: the game-over overlay from a game-over state; power and integrity equal to the server's numbers in a fixture with bonuses (8/8 shown, 13/10 absent); pass in Combat with no eligible attacker; a refused action showing its reason; and the empty state instead of a board when there is no match.
2. **The same board tests fail at the base,** on the behaviour each one pins. To show this, the base's `frontend/` was exported with `git archive 7fdc571e6` into `$S/basefe`, the new test copied in, and the test run there. The output is in `$S/base_board_run.txt`.
   `cd $S/basefe/frontend && npx vitest run src/games/clankers.test.tsx`
   ```
   × shows an empty state with a way back to Draft when no match is open   (mock board shown instead)
   × shows the end overlay when the top-level state says the game is over  (no dialog "Game over")
   × names the bot as winner when the viewer lost
   × shows the server power and integrity once, with no bonus added on top (13/10 present)
   × shows a solo part with the server numbers, not a fixed 1/1
   × shows integrity with no invented maximum, the Core ability, and no 0 cost on installed cards (24/25 present)
   × gives the deathclock damage the engine deals next  ("NEXT DAMAGE 8")
   × offers pass in Combat when no unit can attack     (no pass button)
   × lets a damaged, untapped chassis attack           (no ATTACK button)
   × shows the server reason when an action is refused (no alert)
   × shows the reason of a request the server rejects outright (no alert)
   Tests  11 failed (11)
   ```
3. **Type check.** `cd frontend && npx tsc --noEmit -p .` printed nothing and exited 0.
4. **Build.** `cd frontend && npm run build` ended with `dist/assets/clankers-BauoXYXc.js 43.53 kB │ gzip: 11.95 kB` and `✓ built in 3.39s`.
5. **The rules sheet still renders.** `cd frontend && npx vitest run src/components/lab/RulesSheet.test.tsx` gave `Tests 5 passed (5)`.
6. **Real server states render as described.** `$S/probe/record_states.py` played a human-against-Hard-bot match through the real HTTP routes, using FastAPI `TestClient` with no server process. It recorded the first state in which the bot had a chassis carrying parts, and the final game-over state. `$S/probe/real_payload.test.tsx` then rendered the shipped `ClankersGame` from each. Output is in `$S/probe/real_render_head.txt`:
   ```
   bot chassis Crowd Marcher server 6/4      (opponent area text: "...Crowd MarcherChassis6/4...")
   overlay text: You lostWorkshops: you 0 · MIRTHBOT-1 23Back to Draft
   Tests  2 passed (2)
   ```
7. **The server payload matches what the client reads.** `$S/probe/server_probe.py` gave:
   ```
   top-level keys present: True True | clankers has game_over: False
   player keys: ['compute_cap', 'compute_pool', 'core', 'floor', 'hand', 'hand_size', 'library_size', 'scrap_heap_size', 'scrap_pool', 'structures', 'workshop_integrity']
   core: {"id": ..., "name": "FORGE-Δ", "text": "Your Chassis with integrity ≥5 cost 1 less Compute (min 1)."}
   refusal: (200, {'success': False, 'message': 'Card not in your hand', ...})
   end: is_game_over True winner is human: False winner: bot
   action after end: (400, {'detail': 'Game is finished'})
   ```
8. **Three claims of the rules sheet hold on the server path.** All three probes are in `$S/probe/`.
   - Compute per turn (`compute_probe.py`): human turns had 4, 5, 7, 9; the bot's boots took the turn number from 0 to 1, 2 to 3 and 4 to 5, giving the bot 4, 6 and 8.
   - The deathclock (`deathclock_probe.py`): it is checked only on the bot's turn. It started with no damage, then dealt 2, then 4. The payload's `deathclock_turn` was 1 after the first tick.
   - One attack (`attack_probe.py`): `attack: True phase after: reassemble attacker tapped: True opp integrity 23 -> 21 power 2`.
9. **The mock left no reference.** `git grep -n -E "makeMockState|getMockState|mockStateRef|mock dispatch|ClankersBootScreen|IDLE_LOADING_QUIPS|Iron Frame|Plasma Cannon|Resonant Anvil" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src` found two lines. One is the new test's own assertion that "Iron Frame" is absent (`frontend/src/games/clankers.test.tsx:122`). The other is a stale card name in `prompts/ultra_ai/clankers.md:81`, which does not refer to the mock (see breaks). At the base, the same names were counted in `frontend/src/games/clankers.tsx` (5 lines) and `frontend/src/hooks/useClankersGame.ts` (13 lines).
10. **No Python file changed.** `git diff --name-only 7fdc571e6 HEAD -- '*.py'` printed nothing.
11. **suite_diff.** The suite ran at `c1311a7120866389f2871ba8c11280d1ed34db12` (`$S/after.head`) with the coordinator's `run_suite.py`, then `python3 suite_diff.py base.xml $S/after.xml --deleted --direct base_direct.txt $S/after_direct.txt` was run:
    ```
    12418 base ids, 12418 after, 0 differences
    ```
    pytest gave `253 failed, 12141 passed, 24 skipped`, the same set as the base, since there are 0 differing ids. `diff base_direct.txt after_direct.txt` showed identical exit codes for the 26 direct-run files. With no differing id there was nothing to rerun for flakiness. The report commit that follows changes only this file.

## Tests deleted and outcomes changed

No Python file changed, so no pytest id was deleted, added or changed outcome.

The vitest ids in `frontend/src/hooks/useClankersGame.test.ts` were rewritten for the projector's new signature, `projectClankersState(gameState, viewerId)`:
- removed `nests deathclock_active/turn into a single deathclock object`. It pinned next damage 8 after 3 ticks, which is the bug. It is replaced by `gives the deathclock damage the engine deals at the next tick`, which expects 16.
- removed `defaults next_damage to ≥2 even when deathclock_turn is 0`. Its case is now in the test above (0 ticks → 2).
- removed `synthesizes core, display_name, workshop_integrity_max from backend player`. Nothing read `display_name`, so it is deleted. The maximum is now tested by `has no integrity maximum unless the server sends one`, and the Core by `carries the Core ability text`.
- removed `stubs combat/refill_prompt/game_over/winner so the board does not crash`. It pinned `game_over` to false whatever the server said. It is replaced by `reads game over and the winner from the top-level state`.
- renamed `prefers effective_power/integrity over base power/integrity on floor cards` → `puts the server effective power/integrity on floor cards, printed stats in hand`.
- added `returns null for a state with no Clankers payload` and `keeps the cost only where the server sends one`.
- kept unchanged: `renames active_player → active_seat`, `flattens player.floor {chassis, solo_parts} into assembly_floor[]`, `projects attached parts via attachments[]`, `maps kind strings to ClankersCardType` and `survives a totally empty payload without throwing`.

## Not done

- **HP maximum: client half only.** The server does not send a maximum. `_player_state` in `src/server/session.py:2983-3011` has no such field, and `src/**` is outside this unit's files. The client now reads `workshop_integrity_max` when the server sends it and shows the number alone until then. The server half belongs to whoever owns the Clankers serializer next (see breaks).
- **Structure cost: client half only.** `_part_dto` (`session.py:2832-2849`) sends no `compute_cost`, for structures or for any card on the floor. The client shows a cost chip only when one is sent, so the false "0" is gone, but no real cost appears until the server sends it.
- **Solo parts get no ATTACK button.** The engine lets solo parts attack (`clankers_combat.py:322-350`). The brief named only the damaged-chassis rule, so this is left to CLK-8, which builds attacks from legal actions.

## Breaks that belong to other units

- **Missing server fields** (CLK-2, which owns `src/server/modes/clankers.py` in wave 2; SRV-1 moves the serializer there in wave 1). The serializer sends no `workshop_integrity_max` and no `compute_cost` on floor cards or structures. Structures come labelled `kind: "Part"`.
- **Turn counter reset** (CLK-5, one rule set; CLK-2 if wanted sooner). `session.start_game` runs `mode_adapter.setup_game` first (`session.py:421`), which opens the human's first turn with turn number 1 and 4 compute. It then runs `game.start_game()` (`session.py:423`), which resets `turn_state.turn_number` to 0 (`src/engine/turn.py:137`). As a result the human gets 4, 5, 7, 9, 10 compute and the bot 4, 6, 8, 10, and the header reads "Turn 0" on the first turn. The rules sheet states the numbers as they are now.
- **Deathclock on the bot's turn only** (CLK-5, already listed in `clankers.md §6` break 8). The deathclock is checked and ticks only in the bot's Allocate. The probe confirmed it.
- **Stale comment** (CLK-8). `frontend/src/pages/ClankersGameView.tsx:8-9` still says "Currently mock-data only".
- **Stale comment** (SRV-1, which owns the file in wave 1). `frontend/src/types/game.ts:476-479` still says the hook "falls back to a mock fixture when the field is absent".
- **Stale prompt** (CLK-2, the documents in `clankers.md §5.7`). `prompts/ultra_ai/clankers.md:7` gives starting integrity as 30, and line 81 names Iron Frame and Heavy Iron, which are not CLAN cards.
- **Too little compute passes as success** (SRV-2 and CLK-2, known in PLAN §3.1). `play_card_from_hand` returns `[]` when compute is short (`clankers.py:1074-1076`), and the mode answers "Action accepted". A play the server refused for compute therefore shows no reason. The client still blocks it first by printed cost.
- **UI fed by stubs** (CLK-8). Three parts of the board only ever show a fixed state, because the projector fills them with stubs: `RefillPrompt` (`refill_prompt.pending` is always false), `RefillDot` (`refill_used` is always false) and `CombatLanes` (`combat.attackers` is always empty).

## The rules sheet, sentence by sentence

Line numbers are at the base. No `src/` file changed.

| Sentence | Rests on |
|---|---|
| Bring the bot's workshop integrity to 0. | `src/engine/clankers.py:851-866` (`check_workshop_breached`, `<= 0`); `src/engine/clankers_combat.py:441-447` (combat breach) |
| Each workshop starts at its Core's number, 22 to 27. | `clankers.py:327-330` (setup takes the Core's `workshop_integrity`), called from `src/server/modes/clankers.py:83`; Cores in the four decks: `clan_forge.py:137` (25), `clan_ethos.py:250` (22), `clan_mirth.py:243` (23), `clan_bulwark.py:295` (27); probe: start 25/23 |
| You start with 7 cards from a 60-card deck. | `clankers.py:60` (`CLANKERS_HAND_FLOOR = 7`), `:308-316` (opening draw); `CLAN_STARTER_DECKS` decks of 60 (checked: 60 each) |
| Your units untap, your hand refills to 7, and your compute resets: 4 on your first turn, then 5, 7, 9, and 10 from then on. | `modes/clankers.py:463-472` (untap), `:493` (`emit_refill_query(take=True)`), `:480` (`min(cap, 3 + turn_num)`); `clankers.py:69-70`; counter reset: `session.py:421-423`, `turn.py:137`; probe: 4, 5, 7, 9 |
| The bot gets 4, 6, 8, then 10. | `clankers_turn.py:808` (turn number +1 at the bot's Boot), `:849`; probe: bot boots 0→1, 2→3, 4→5 |
| Unspent compute is lost. | `modes/clankers.py:480` and `clankers_turn.py:849` overwrite the pool at turn start |
| You play cards in Assemble, fight in Combat, and play cards again in Reassemble. | `modes/clankers.py:41` (`_HUMAN_PHASES`), `:418-420` (order); board plays cards only in Assemble/Reassemble (`games/clankers.tsx` `MyHand` `playable`) |
| Pass moves to the next step. In Reassemble it ends your turn, and the bot plays its whole turn at once. | `modes/clankers.py:418-424` (END_PHASE), `:561` (`tm.run_turn(next_player)`) |
| A chassis is a unit with power, integrity, weapon slots and add-on slots. | `clankers.py:1238` (`make_chassis`) |
| A weapon adds power to its chassis and fills weapon slots. | `clankers.py:572-596` (`_base_power`), `:495-497` (`weapon_slot_cost`) |
| An add-on adds power and integrity and fills one add-on slot. | `clankers.py:572-596`, `:598-619` (`_base_integrity`), `:496` (cost 1) |
| A chassis shows its numbers with its parts counted. | the board shows `effective_power`/`effective_integrity` from `compute_effective_power`/`_integrity` (`session.py:2856-2872`) |
| A weapon or add-on with no chassis is a solo part: a 1/1 unit, unless its text says otherwise. | `clankers.py:84-85`, `:636-643`; `clankers_combat.py:139-160` (self-mobile) |
| A part you play from this board always lands as a solo part. | `games/clankers.tsx:1742` (no `attachTo`); `clankers.py:1150-1163` |
| A transient is used once, then goes to your scrap heap. | `clankers.py:1166-1199` (`_play_transient`, `_move_card_to_scrap`) |
| A structure stays. You keep at most 3, and a fourth sends your oldest to the scrap heap. | `clankers.py:72`, `:1201-1218` (`_play_structure`) |
| Scrap is a second resource that some cards give and others spend. You hold at most 10. | `clankers.py:71`, `:410-416` (`_gain_scrap`, capped); gains `clan_forge.py:170`, spends `clan_forge.py:526` |
| Press ATTACK on one untapped chassis, or Pass. | `games/clankers.tsx:1066`, `:1133`; the pass strip on the viewer's turn |
| The fight happens at once and play moves to Reassemble. | `modes/clankers.py:357-373` (`_resolve_combat_with_attackers`, then phase `reassemble`); probe: phase after attack `reassemble` |
| The bot may block your attacker with one untapped unit. | `clankers_combat.py:697-743` (defender AI, one blocker per attacker, not reused), `:352-378` (untapped) |
| You cannot block the bot's attackers. | `modes/clankers.py:640-644` (human handler restored to None), `clankers_combat.py:697-711` (no handler → no blocks) |
| An unblocked attacker deals its power to the other workshop. | `clankers_combat.py:773-788` |
| An attacker and its blocker deal their power to each other at the same time. | `clankers_combat.py:748-758` (powers taken first), `:793-848` |
| Attacking taps a unit until its owner's next turn. | `clankers_combat.py:677`; untap at `clankers_turn.py:821-832` (bot) and `modes/clankers.py:463-472` (human) |
| Damage stays on a unit from turn to turn. | `clankers_combat.py:858-875`; `clankers_turn.py:1305` |
| A unit is destroyed when its damage reaches its integrity, and a destroyed chassis takes every part on it to the scrap heap. | `clankers_combat.py:536-558`; `clankers.py:872-1015` (`death_cascade`) |
| During the bot's turn, once either library holds 5 cards or fewer, the deathclock starts. | `clankers_turn.py:945` (bot's Allocate only), `clankers.py:794-808`, `:81`; probe |
| On each bot turn after that, both workshops lose 2, then 4, then 8, doubling each time. | `clankers.py:810-848`, `:73-74`; probe: 2, then 4 |
