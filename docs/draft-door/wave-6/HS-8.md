# HS-8: The Hearthstone board plays what the server offers: every target, option, place and attacker

Wave 6, cut from `hd-bots` at the wave's base `910384974`. Needs HS-7 (wave 5: target specs, the legal list with every target, option and place; `apply_hearthstone_action` reads `choice` and `slot`), HS-5 (wave 3: seats, secrets and weapons in `mode_state`), SRV-2 and SRV-3 (one server loop; `submit_human_action`), FE-1 and FE-4 (the client kit), all merged there. Runs beside HS-7b and the other early units; no file is shared. Later units that build on it: FE-5 (wave 6, a late unit cut after this one merges: it edits `handleConcede` in `HSGameView.tsx`), HS-10 (wave 7: the log, the paced bot turn, faces to budget), HS-12 (wave 8: the mulligan screen). Plan: `docs/draft-door/PLAN.md` §4.7 row HS-8; §3.1 row Hearthstone; §3.2; §3.3 items 3 and 4; §4.3 rows `src/server/models.py`, `frontend/src/types/game.ts`, `tests/server/snapshot_recorder.py`; §4.13 rows "HS-7"; §4.14 item 46. Brief written 2026-12-15. Every path and line number below was read at `910384974`.

## Goal

The owner asked for the breaks a player meets to be fixed and for normal mechanics: you choose your attackers, a targeted card asks for its target, and a card costs what it says (PLAN §3.6). Since HS-7 the engine takes every target, Choose One option and board place from the move, and its legal list names each one. The board sends none of them. It decides on its own what can be played, from the printed cost, and what can attack, from a copy of the rules. So today a person meets these breaks:

- A spell dropped on a minion is sent with no target (`HSGameBoard.tsx:376-386`), and is refused "Choose a target". Fireball, Frostbolt and every targeted spell cannot be cast from the board.
- A targeted Battlecry minion (Fire Elemental, Cruel Taskmaster, Shattered Sun Cleric) is refused while a target stands, every Choose One card (Druid of the Claw, Wrath, Nourish) is refused "Choose an option", and every minion lands at the right end.
- Fireblast and Lesser Heal are refused: the Hero Power is sent with no target (`HSGameBoard.tsx:579`).
- The hero cannot attack with a weapon: the own portrait is never an attacker (`HSGameBoard.tsx:572-580`).
- A Windfury minion is never offered its second attack (`useHSGame.ts:187`), and a minion the server would let attack (Charge given by a buff, a Rush target) or would refuse (Ancient Watcher) is judged by the client's copy of the rules.
- A card a discount makes affordable reads as unplayable, with the client's own "Insufficient mana or no valid target" (`HSGameBoard.tsx:303`, `hearthstone.play.md:43`); a Hero Power that costs 0 reads 2 (`useHSGame.ts:150`, `HSHeroPortrait.tsx:229-232`).

What a person sees when it is done:

- **Every move the server offers can be made, and nothing else.** The board draws playable cards, attackers, targets, options and places from the server's list, and sends the offer's own request.
- **A targeted card asks for its target.** Drag a spell onto a character, or click it and then click a highlighted character. Only legal targets light. A card with no legal target is not playable and says why on hover.
- **A minion goes where it is dropped.** Dropping it between two minions puts it there. A Battlecry minion that needs a target is placed first, then asks for its target.
- **Choose One shows its options** with the card's own words for each, and an option with a target then asks for it.
- **The Hero Power asks for its target** when it names one; the hero with a weapon attacks like a minion; a Windfury minion attacks twice.
- **Numbers are current:** each hand card shows the cost the server charges, and the Hero Power its real cost, 0 included.
- **A disabled control says why on hover, in the server's words** ("Needs 4 mana", "No legal target", "It is Frozen", "Hero Power already used this turn"), and a refused move shows the server's reason at the control.
- No new words at rest: the board holds no more words than at the base (§3.2 rule 5; HS-10 brings it to budget).

## Read first

- `CLAUDE.md`, `ARCHITECTURE.md`, `docs/design/brand.md`.
- PLAN: §1.3 (`legal` returns disabled actions with their reason; the client reads the same list); §2.1; §3.1 row Hearthstone; §3.2 (rules 1-5); §3.3 items 1-4; §4.2 ("Machine": vitest's `cacheDir` and `--minWorkers` with `--maxWorkers`; "Recordings"; "Tests a deliberate change flips"; "New test files"); §4.3 rows `src/server/models.py`/`game.ts`, `tests/server/snapshot_recorder.py`, `frontend/src/components/draft/*`, `frontend/src/pages/GameView.tsx` (FE-5's row: the six views' concede); §4.5 (the contract with HS-7b on the merged head); §4.13 rows "HS-7 | Who carries `choice` and `slot`" and "The gap until HS-8"; §4.14 item 46 (`pile_name`).
- `docs/draft-door/games/hearthstone.md` §7 unit 11; `docs/draft-door/games/hearthstone.play.md` lines 18-47 and 75-86 (what a person met).
- Reports: `wave-5/reports/HS-7.md` whole, above all "As built" (the reason table, the legal list's payload and id form), "For HS-8"; `wave-3/reports/HS-5.md` (the seats in `mode_state`); `wave-5/reports/SCP-5.md` (the same job done for SCP: the state's `legal` offers with `request` and `disabled_reason`, the hook's `dispatch`).
- The code at `910384974`:
  - `src/server/modes/hs.py` whole (191 lines): `handle_action` `:57-91`, `client_fields` `:130-170`, `get_hero_power_cost` `:179-185`.
  - `src/server/modes/scp.py:168-176` (`_legal`, the offers' shape) and `:762` (sent in `mode_state.legal`); `frontend/src/hooks/useSCPGame.ts:116-160`, `:233`, `:263-280` (`SCPOffer`, `projectOffer`, `dispatch`): the pattern to copy.
  - `src/engine/hearthstone_legal_actions.py`: `legal_hearthstone_actions` `:27-50` (empty for a seat that is not active), `apply_hearthstone_action` `:127-149` (reads `payload["choice"]`, `payload["slot"]`, `payload["target_id"]` for the Hero Power, `payload["attacker_id"]`), `_play_variants` `:172-185`, `_legal_play_card_actions` `:188-241`, `_legal_hero_power_actions` `:271-303`, `_legal_attack_actions` `:306`. Read only.
  - `src/engine/hearthstone_play.py`: `play_refusal` `:90`, `hero_power_refusal` `:187`, `attack` `:239-252`; `src/engine/hearthstone_combat.py`: `attack_refusal` `:68-95`, `_attacker_refusal` `:219-265`; `src/engine/hearthstone_cost.py` `effective_cost`. Read only.
  - `src/engine/hearthstone_turn.py:274-309` (read only): a person's action dict reaches `apply_hearthstone_action` as the payload (`:303-305`), so every key `handle_action` puts in it arrives.
  - `src/server/models.py:166-205` (`PlayerActionRequest`; `pile_name` `:192`); `frontend/src/types/game.ts:541-575` (the client's `PlayerActionRequest`, which has no `pile_name`, `choice` or `slot`); `frontend/src/hooks/useCatsGame.ts:216-222` (the local type that adds `pile_name`, read only).
  - `frontend/src/hooks/useHSGame.ts` whole (249 lines): `sendHSAction` `:33-61`, `playCard` `:64-69`, `attuneCard` `:72-74`, `attack` `:77-82`, `useHeroPower` `:85-89`, `canPlayCard` `:122-136`, `canAttuneCard` `:138-144`, `canUseHeroPower` `:147-151`, `getAttackableTargets` `:165-182`, `canAttack` `:185-196`, `parseMana` `:232-237`, `parseAffinity` `:239-249`.
  - `frontend/src/components/game/HSGameBoard.tsx` whole (591 lines): props `:60-79`, the interaction mode `:81`, `handleMyMinionClick` `:228-242`, `handleTargetClick` `:245-252`, `handleHandCardClick` `:279-284`, `handleHandCardInspect` `:297-350`, the battlefield drop zone `:357-371`, `handleOpponentMinionDrop` `:376-386`, `handleOpponentHeroDrop` `:388-400`, the own minions `:533-544`, the hand `:557`, the own hero `:572-580`, the attack prompt `:584-588`.
  - `frontend/src/components/game/HSHeroPortrait.tsx` (249 lines): the Hero Power button `:217-244` (`|| 2` at `:229`, `:232`; `?? 2` at `:241`, `:244`); `HSHandCard.tsx`, `HSMinionCard.tsx`, `HSModeState.ts` (`readHSSeat` `:22`).
  - `frontend/src/pages/HSGameView.tsx` (410 lines): the hook `:120-132`, the board's props `:266-274`; `handleConcede` `:183-193` is FE-5's (do not touch).
  - The kit (`frontend/src/components/draft/index.ts`): `RefusalNote`, `useRefusal`, `DisabledReason`.
  - `tests/server/snapshot_recorder.py:307-323` (`_hs_move`); `tests/test_hearthstone_human_path.py` (`_human_turn`, `_in_hand`, `_run`: a server session with a person, to copy).

## Files you own

- `src/server/modes/hs.py`: `handle_action` (the request's `choice` and `slot` into the action) and `client_fields` (the offers, the refusals and the costs, step 2).
- `src/server/models.py`: `PlayerActionRequest`'s `choice` and `slot` only.
- `frontend/src/types/game.ts`: `PlayerActionRequest`'s `choice`, `slot` and `pile_name` only (`models.py` has `pile_name`; the server reads it for `CATS_CHOOSE_PILE`).
- `tests/server/snapshot_recorder.py`: `_hs_move` only.
- `frontend/src/hooks/useHSGame.ts`, new `frontend/src/hooks/useHSGame.test.ts`.
- `frontend/src/components/game/HSGameBoard.tsx` (+ its test), `HSHandCard.tsx`, `HSMinionCard.tsx`, `HSHeroPortrait.tsx`, `HSCardDetailPanel.tsx` (only if a prop changes), `HSModeState.ts`, and a new `HSChooseOne.tsx` (or a name of your choice under `components/game/HS*`) for the option picker.
- `frontend/src/pages/HSGameView.tsx` (+ its test): the hook's and the board's wiring only. Not `handleConcede` or anything of the concede (FE-5).
- `prompts/ultra_ai/hearthstone.md`: the request rows `:63-66` only (the request now carries `choice` and `slot`).
- New `tests/server/test_hs_requests.py` (regression tests and the headless test per action type).
- Your report: `docs/draft-door/wave-6/reports/HS-8.md`.

## Scope against the plan's row

- **Disabled moves and their reasons come from the server, in `hs.py`.** PLAN §1.3 asks the legal list for disabled actions with their reason; HS-7's list holds only the moves the rule takes, and `hearthstone_legal_actions.py` is not this unit's this wave (HS-9's port reads it). The mode computes each disabled control's reason from the rule's own refusal functions (step 2), so the client still copies no rule.
- **`HSModeState.ts`, `useHSGame.test.ts` and a picker component** are added to the row's "HS frontend files": they are this game's board files, and no other unit holds them.
- **The Ultra prompt's request rows.** The "Watch Claude play" spectator loads `prompts/ultra_ai/hearthstone.md` (ask 2). It says the request carries no option yet (`:63`); after this unit it does.
- **Not this unit's:** the concede (FE-5), the log, faces and word budget (HS-10), the mulligan screen (HS-12), the kit (FE-5 holds it this wave; a kit change you need goes to your report), `useCatsGame.ts`'s local `pile_name` type (it stays until a unit next edits the Cats board, PLAN §7).

## Do not touch

- `src/engine/**` (HS-7b, HS-9 and others), `src/cards/**`, `src/ai/**`.
- `src/server/session.py`, `src/server/modes/base.py`, `src/server/routes/**`.
- `frontend/src/components/draft/**` (FE-5), `frontend/src/components/brand/**`, `frontend/src/pages/` other than `HSGameView.tsx`, `frontend/src/draft/hearthstone.ts` (HS-15), every other game's files.
- `handleConcede` in `HSGameView.tsx` (FE-5).
- `tests/fixtures/**`, `tests/conftest.py`, `pytest.ini`. Never commit a recording.

## What is true now

Read at `910384974`; check each in step 0.

| Case | At `910384974` |
|---|---|
| A person's `HS_PLAY_CARD` for Fireball with `targets: [[<enemy minion>]]` through `handle_action` | taken (HS-6's human path); the board never sends the target (`HSGameBoard.tsx:376-386` sends `onPlayCard(sourceCardId)`) |
| A request with `choice: 1` for Druid of the Claw | `PlayerActionRequest` drops the unknown field; refused "Choose an option" |
| A request with `slot: 0` for a minion beside two others | the field is dropped; the minion lands at the right end |
| `HS_HERO_POWER` with `targets: [[<enemy minion>]]` for Fireblast | taken: `handle_action` passes the first target as `target_id`; the board sends none (`HSGameBoard.tsx:579`, `useHSGame.ts:85-89`) |
| The own hero with a weapon | never offered as an attacker on the board; `HS_ATTACK` with `source_id` the hero's id is taken by the server |
| `mode_state` for the person | `{"seats": {...}}` only (`hs.py:130-170`): no offers, no costs, no reasons |
| The Hero Power's cost after Rift Conflagration (0) | the server sends `hero_power_cost: 0`; the button reads 2 (`HSHeroPortrait.tsx:229-232`, `||`) and `canUseHeroPower` checks 2 against the mana (`useHSGame.ts:150`) |
| The recorder's person (`_hs_move`) | sends each listed action's `card_id`, `targets` and attacker, never `choice` or `slot` (`snapshot_recorder.py:307-323`); every place variant of one minion is one request |

## Change

Commit each green step at once. Server first, so the board has something to read.

### Step 0. Reproduce at the base

1. Keep per-test outcomes at the base (`--junitxml`) for `tests/test_hearthstone_human_path.py tests/server tests/test_hearthstone_play.py tests/hearthstone/test_hs7_legal.py tests/ai/hearthstone`.
2. The client at the base, from `frontend/` with a scratch `cacheDir` and `--outDir` (as `ci_quick.sh` writes them): `npx tsc --noEmit`; `npx vitest run --minWorkers=1 --maxWorkers=2` (at the landing, `76 passed` files, `756 passed` tests); `npx vite build`.
3. Record Hearthstone to scratch: `PYTHONHASHSEED=0 python3 -m tests.server.snapshot_recorder hearthstone --out <scratch>/hearthstone.base.json`.
4. The words at rest: with `frontend/src/test/wordsAtRest.ts`, count the board at rest on one mid-game fixture state (a person's turn, five cards in hand, minions on both sides) at the base, and keep the number.
5. Reproduce each row of the table with a server test or a probe in your scratch folder.

### Step 1. The request carries the option and the place (`models.py`, `game.ts`, `hs.py`'s `handle_action`), one commit

- `PlayerActionRequest` gains `choice: Optional[int]` ("Hearthstone Choose One option, 0-based in printed order") and `slot: Optional[int]` ("Hearthstone board place, 0 to the player's minion count; none is the right end"). The client type gains `choice?: number`, `slot?: number` and `pile_name?: string`.
- `handle_action` puts `choice` and `slot` in the action dict when the request has them. Keep its turn check and its field checks.
- Tests in `tests/server/test_hs_requests.py`, through a server session with a person (copy `tests/test_hearthstone_human_path.py`'s fixture), regression tests that fail at the base: Druid of the Claw with `choice: 0` is taken and the minion has Charge (`choice: 1`: Taunt and +2 Health); Defender of Argus with `slot: 1` between a Wisp and a Yeti lands between them and both have Taunt; Wrath with `choice: 1` and a target deals 1 and draws.

### Step 2. The server sends the offers, the costs and the reasons (`hs.py`'s `client_fields`), one commit

`mode_state` gains, for the viewer only (a spectator and the other seat get none of it):

- **`legal`**: the viewer's offers now, from `legal_hearthstone_actions(game, viewer)` (empty when the viewer is not the active seat or the game is over). Each offer: `id`, `type`, `label` (the list's own), the fields a board needs to find it (`card_id`, `attacker_id`, `target_id`, `choice`, `slot`, as the payload has them) and `request`: the request that sends it, exactly as `PlayerActionRequest` takes it (`action_type`, `card_id`, `source_id` for an attacker, `targets: [[id]]` for a play's or Hero Power's or attack's target, `choice`, `slot`). The client sends `request` as written, with its `player_id`, as SCP's board does.
- **`costs`**: each card in the viewer's hand, its `effective_cost` (the price the rule charges).
- **`refusals`**: for each card in the viewer's hand, each of the viewer's minions and its hero, and its Hero Power, that has no offer, the rule's reason: `play_refusal(game, viewer, card_id)` for a hand card; the first reason of `combat_manager.attack_refusal` over the enemy characters for an attacker (the attacker's own refusal, such as "It is Frozen" or "It already attacked this turn", whatever the target); `hero_power_refusal(game, viewer)` for the Hero Power; "Not your turn" for all of them while the other seat acts. Keep the reasons exactly as the engine gives them.
- The cost: one call of the legal list per viewer per state. Measure `client_fields`' time on the recorded game (median and largest over its states) and report it; HS-7 measured at most 76 actions in a decision.

Tests in `tests/server/test_hs_requests.py`: for a position with Fireball, Druid of the Claw, a Battlecry minion, a Windfury minion that has attacked once, a weapon, Fireblast and a card the mana does not cover, `mode_state.legal` holds exactly the legal list's moves and each `request`, sent through `handle_action` on a fresh session, is taken; `costs` reads Preparation's discount (Fireball at 1 after Preparation); `refusals` holds "Needs N mana" for the unaffordable card and "It is Frozen" for a frozen minion; the other seat's and a spectator's `mode_state` hold no `legal`, `costs` or `refusals`.

### Step 3. A headless test per action type (`tests/server/test_hs_requests.py`)

For each kind of move, sent from an offer's `request` through `handle_action` in a session with a person (`tests/test_hearthstone_human_path.py`'s fixture): `HS_PLAY_CARD` with a target (Fireball at a minion), with an option (Druid of the Claw), with an option and a target (Wrath, Keeper of the Grove), with a place (a minion at slot 0), with a place and a target (Fire Elemental at slot 1 and a target); `HS_HERO_POWER` with a target (Fireblast) and with none (Armor Up!); `HS_ATTACK` with a minion and with the hero holding a weapon; a Windfury minion's second attack; `HS_ATTUNE_CARD` in Frierenrift; `HS_END_TURN`. Each is taken and its effect is in the state the answer carries.

### Step 4. The hook reads the offers (`useHSGame.ts`, `HSModeState.ts`), one commit

- `HSModeState.ts` reads `mode_state.legal`, `costs` and `refusals` (typed, as `readHSSeat` reads the seats).
- The hook exposes, from the offers alone: the offers for a hand card, for an attacker and for the Hero Power; the legal targets of a card under an option, of an attacker and of the Hero Power; whether a card has options or places; the cost of each hand card; the reason for each disabled control; and one `send(offer)` that posts `offer.request` with the player id and returns the server's `{ ok, reason }`.
- Delete the client's rule copies: `canPlayCard`, `canAttuneCard`, `canUseHeroPower`, `getAttackableTargets`, `canAttack`, `parseMana`, `parseAffinity`, and the `playCard`, `attuneCard`, `attack`, `useHeroPower` builders that make requests by hand. `endTurn` sends `HS_END_TURN`'s offer. Grep each name first (proof 4).
- `useHSGame.test.ts`: with a fixture state, each query returns what the offers say; `send` posts the offer's request unchanged.

### Step 5. The board plays the offers (`HSGameBoard.tsx`, `HSHandCard.tsx`, `HSMinionCard.tsx`, `HSHeroPortrait.tsx`, the picker), one commit per part

The interaction, as a person meets it in Hearthstone:

1. **A card with one offer** (no target, option or place to choose: a spell with no target, a weapon, a Secret) plays on drop onto the board or on Play in the inspector.
2. **A targeted spell**: dragging it lights its legal targets (friendly or enemy minions and heroes, as its offers say); dropping it on one sends that offer. Clicking Play in the inspector enters a target mode with the targets lit; a click on one sends it, Escape or a click elsewhere cancels.
3. **A minion**: dropping it on the own board at a gap gives its `slot` (0 to the minion count, from the drop's position between the minion cards). If its offers at that place carry targets, the board then enters target mode for its Battlecry; with none legal it is sent at once.
4. **Choose One**: the picker shows each option's label (`PlaySpec.options[i].label`, the offer's `label` after the colon) as a button, only while choosing; an option with a target then enters target mode. A disabled option is not shown.
5. **The Hero Power**: a click sends it when it has one offer with no target, and enters target mode when its offers carry targets.
6. **Attacks**: an attacker is any own minion or the own hero with an attack offer; its targets are its offers' targets. Drag or click, as today. The hero with a weapon attacks from its portrait. A Windfury minion stays an attacker while it has an offer.
7. **Disabled controls**: a hand card, minion, hero or Hero Power with no offer shows the server's reason (`refusals`) on hover through the kit's `DisabledReason`. A refused send shows the server's reason at the control through the kit's `RefusalNote`/`useRefusal`, not in a panel at the page's top.
8. **Numbers**: each hand card shows `costs[card_id]` beside its printed cost only when they differ (the current value is the one the server charges, §3.3 item 4); the Hero Power shows `hero_power_cost` as sent, 0 included (no `|| 2`, no `?? 2`).
9. **Words**: the target mode's prompt is at most 6 words ("Choose a target · Esc to cancel"); the picker's words are the card's own and only while choosing. The board at rest holds no more words than step 0.4's count.

`HSGameBoard.test.tsx` (rendered tests of what a person sees and sends, with `fireEvent` drags as the existing tests do): Fireball dragged onto an enemy minion sends `{action_type: "HS_PLAY_CARD", card_id, targets: [[minion]]}`; while Fireball is dragged only its legal targets are lit; a Fire Elemental dropped between two minions sends `slot: 1`, then asks a target and sends it; Druid of the Claw shows two options with the card's words and sends `choice`; Fireblast enters target mode and sends `targets`; the own hero with a weapon attacks the enemy hero; a Windfury minion with an offer after one attack can attack again; an Ancient Watcher with no offer is not an attacker and shows "It cannot attack" on hover; a card `costs` makes cheaper reads its current cost and is playable; a 0-cost Hero Power reads 0; a refused send shows the server's reason at the control; the at-rest word count is not above step 0.4's.

### Step 6. The recorder's person sends the option and the place (`snapshot_recorder.py`'s `_hs_move`), one commit

`_hs_move` builds each candidate request from the offer's `request` as `client_fields` builds it (or from the payload, with `choice` and `slot` added and `source_id` from `attacker_id`), so the recorded person plays Choose One cards and places. The Hearthstone recording changes (see "Recordings").

### Step 7. The Ultra prompt (`prompts/ultra_ai/hearthstone.md:63-66`), one commit

Say what the request now carries: `choice` for a Choose One card and `slot` for a minion's place; drop "(the request carries no option yet)". Only what is true.

## Open items the planner gave this unit

Reproduce each in step 0 before you change it.

| Item | Source | Step; test |
|---|---|---|
| The client takes playable, cost and targets from the server; drag-to-target, Hero Power targets, hero and weapon attacks, Windfury, placement, Choose One; the client rule copies deleted | §4.7 row HS-8; `hearthstone.md` §7 unit 11 | 2, 4, 5 |
| A 0-cost Hero Power counts as 0, not 2 | §4.7 row (HS-5) | 4, 5 |
| The request carries `choice` and `slot` (`models.py`, `game.ts`, `hs.py`, `_hs_move`) | §4.13 (HS-7) | 1, 6 |
| Targeted Battlecries, Choose One, Fireblast and Lesser Heal refused from the board | §3.1, HS-7's report | 1, 5 |
| `pile_name` in `game.ts`'s request type | §4.14 item 46 (CATS-8) | 1 |
| Found while writing this brief: a spell dropped on a minion is sent with no target; the own hero is never an attacker | `HSGameBoard.tsx:376-386`, `:572-580` | 5 |

## Proofs

Run from your worktree root with `PYTHONPATH=.`; the client from `frontend/` with a scratch `cacheDir`. Give each command and the last lines of its output.

1. **Each regression test fails at the base and passes at your head** (PLAN §4.2): reverse only your source change (`git diff 910384974..HEAD -- src/server/models.py src/server/modes/hs.py | git apply -R`), run `tests/server/test_hs_requests.py -rA`, then `git checkout -- <those files>`; the step-1 tests and the step-2 offer tests fail on behaviour, the per-action-type cases that the base already takes (an attack, a Fireball sent with its target) pass at both and are named guards. Then the head run: all pass.
2. **The server tests.** Step 0.1's command at your head: every test keeps its outcome except your new ids (passed) and the flips you name.
3. **The client.** `npx tsc --noEmit` (no output); `npx vitest run --minWorkers=1 --maxWorkers=2`: every file passes, with your new tests; `npx vite build` exits 0. Name each vitest you changed and why.
4. **The rule copies are gone.** At your head, `git grep -n -E "canPlayCard|canAttuneCard|canUseHeroPower|getAttackableTargets|parseMana|parseAffinity|hero_power_cost \|\| 2|hero_power_cost \?\? 2" HEAD -- frontend/src/hooks/useHSGame.ts frontend/src/components/game/HS* frontend/src/pages/HSGameView.tsx` prints only the two printed-cost readers for display, which stay: `HSCardDetailPanel.tsx`'s and `HSHandCard.tsx`'s own `parseMana` (`:17`, `:49` and `:37`, `:43` at the base; a rename is yours to choose). At the base the same grep prints those four lines and every line you remove (the checker ran it at `910384974`: 61 lines in `useHSGame.ts`, `HSGameBoard.tsx`, `HSGameBoard.test.tsx`, `HSHeroPortrait.tsx`, `HSGameView.tsx` and the two readers; list them). `canAttack` is a prop name of `HSMinionCard`; grep it in the two HS hook and board files and say what remains.
5. **The board plays every offer.** A vitest (or a scripted walk through the board's handlers) over the offers of five positions of the recorded game (`hearthstone.base.json`'s states with the person to act): each offer is reachable by a drag or a click sequence, and the request the board sends equals the offer's `request`. Give the counts.
6. **The contract with HS-7b** (PLAN §4.5) is checked by the wave's integration on the merged head: a person's Swipe lights every enemy character and sends the one it is dropped on. At your head, write the vitest so it reads Swipe's targets from a fixture's offers (no Swipe-specific code).
7. **`python3 -c "import src.server.main"`** exits 0.
8. **suite_diff** (PLAN §2.1). `models.py` is shared, so `scripts/ci_quick.sh --base 910384974 --plan hearthstone` escalates to `full`. The wave's base files are `hd/base6/base.xml` and `hd/base6/base_direct.txt` in the run's scratch folder (made at `910384974` on the suite box; pytest's last line `249 failed, 19894 passed, 223 skipped, 156 xfailed`). After your last commit: `SUITE_TOOLS=<scratch>/hd/base6 <scratch>/hd/remote_suite.sh <your worktree> <your scratch folder> after`, then `python3 scripts/safety/suite_diff.py <base.xml> <after.xml> --direct <base_direct.txt> <after_direct.txt>`. The only differences: your new ids (passed), the flips you name, and `test_client_state_matches_recording[hearthstone]`.

## Tests your change flips

Files you do not own: name each id with its cause and its new expectation; do not edit it (PLAN §4.2).

- `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[hearthstone]`: `mode_state` gains `legal`, `costs` and `refusals`, and the recorded person now plays options and places.
- Any shared server test that compares a Hearthstone `mode_state` whole.

## What must not change

- The engine and every rule: this unit only carries what the engine already takes and sends what it already lists.
- Every other mode's requests and states (the two new request fields are optional and only `hs.py` reads them).
- The concede and its question (FE-5's), the end overlay, the header.
- The words at rest (no more than step 0.4's count).

## Recordings

PLAN §4.2. Record `hearthstone` at your head (`--out <scratch>/hearthstone.head.json`) and compare it whole with step 0.3's: every state's `mode_state` gains the three fields for the person, and the game itself moves from the first Choose One or place the recorded person now sends. Name each group of differences with its cause. Record the other nine modes once at your head and show they equal their base runs (the request model's two optional fields must move none). Never run `--write`; never commit a fixture.

## Rules every wave-6 unit follows

- **Base.** `910384974` (wave 5 merged with its closing and landing, on `hd-bots`), as the run's prompt names it. Work in your own git worktree; in a sparse checkout include `src tests frontend/src scripts docs data prompts .claude`. Never work in the coordinator's checkout: two servers run from it. A Vite or vitest run sets its own `cacheDir` (PLAN §4.2).
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, reports and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. `git checkout -- <files>` only to restore files after a base run.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Keep no alias for a deleted name.
- **Machine.** This Mac is shared and loaded, and has frozen under load. While building, run only the tests this brief names and the ones you write, one run at a time. Run the full suite once, at the end, on the suite box, for suite_diff. Start no long-lived process and no server; never stop a process by pattern.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs.
- **suite_diff on one machine.** Compare a Linux run only with a Linux run. Write no host name into the repository.
- **The repository is public.** Commit no key, no token, no host name and no absolute path from this machine. Scratch files, XML and recordings go in your scratch folder, never `/tmp` and never the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- The files changed, with lines added and removed.
- Each proof: the command and the last lines of its output; for each regression test, its base run and its head run.
- The "What is true now" table at the base and at your head.
- As built: the offer's fields and its `request`; `costs` and `refusals`, with each reason's source; `client_fields`' measured time; the hook's queries and `send`; how a drop's place is read; the picker.
- The words at rest, at the base and at your head, on the same fixture.
- Every test id added, changed or whose outcome changed, with the reason; the flipped tests in files you do not own, each with its new expectation.
- Each recording difference, grouped, with its cause.
- For FE-5: what `HSGameView.tsx` looks like around `handleConcede` at your head (FE-5 is cut after you merge). For HS-10: any kit part the board needed and did not get.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each.
