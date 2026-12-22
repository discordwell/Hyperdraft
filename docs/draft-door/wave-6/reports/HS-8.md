# HS-8 report: the Hearthstone board plays what the server offers

Branch `hd-w6/HS-8`, base `8ea9e5a81` (the run's base; only docs differ from `910384974`, where the brief's line numbers were read).

## What a player and a caller see now

- **Every move the server offers can be made from the board, and nothing else.** The board reads playable cards, attackers, targets, options and places from `mode_state.legal` and sends each offer's own `request`. Over five recorded positions, all 100 offers were made by a drag or a click sequence and each sent exactly its request (proof 5).
- **A targeted card asks for its target.** Dragging Fireball lights only its offered targets, and a drop sends that target. Play in the inspector enters target mode ("Choose a target · Esc to cancel"); a click sends, Escape or a click elsewhere cancels.
- **A minion goes where it is dropped.** While a minion card is dragged or primed, a gap shows between the person's minions and at each end; a drop there sends that `slot` (a drop elsewhere on the row counts the minions left of it; the inspector's Play takes the right end). A Battlecry minion with targets then asks for its target.
- **Choose One shows its options** in the card's own words, only while choosing; an option with a target then asks for it.
- **The Hero Power asks for its target** when its offers name one, and sends at once when not. **The hero with a weapon attacks** from its portrait, by click or drag. **A Windfury minion** stays an attacker while it has an offer.
- **Numbers are current.** A hand card's gem shows the cost the server charges, with the printed cost struck through beside it only when they differ. The Hero Power shows `hero_power_cost` as sent, 0 included.
- **A disabled control says why on hover, in the server's words** (`DisabledReason`), and a refused send shows the server's reason at the control that sent it (`RefusalNote`), not in the sidebar.
- **A caller**: `PlayerActionRequest` takes `choice` and `slot`; `hs.py` passes them to the engine. A seat whose moves come by request (a person's, or an Ultra seat) gets `mode_state.legal`, `costs` and `refusals`; the bot seat and a spectator get only `seats`.
- No new words at rest: 72 at the base and 72 at the head on the same position, the same 72 tokens.

## Commits, in order

| Commit | Step |
|---|---|
| `7df22e323` | 1: the request carries `choice` and `slot` (`models.py`, `game.ts` with `pile_name`, `hs.py`'s `handle_action`), step-1 regression tests |
| `7277b16e2` | 2: `client_fields` sends `legal`, `costs` and `refusals` to a person's seat; step-2 tests |
| `409c0d1a1` | 3: a headless test per action type |
| `7521486b2` | 4 and 5: the hook reads the offers and sends them; the board, hand card, minion card, portrait and picker play them; the view's wiring; their tests |
| `62e6225d4` | 6: the recorder's person sends each offer's request |
| `6634464df` | 7: the Ultra prompt's request rows |
| `9c4076672` | 5: hand cards carry `data-card-id`, so the offer walk finds a card when the hand holds two of one name |
| (this report) | report |

Steps 4 and 5 are one commit: the hook's new API and the board's props build only together (as SCP-5 found for its hook and page).

## Files changed (added / removed lines, base to code head)

```
frontend/src/components/game/HSChooseOne.tsx       34 / 0 (new)
frontend/src/components/game/HSGameBoard.test.tsx 397 / 74
frontend/src/components/game/HSGameBoard.tsx      377 / 261
frontend/src/components/game/HSHandCard.tsx        25 / 24
frontend/src/components/game/HSHeroPortrait.tsx   114 / 70
frontend/src/components/game/HSMinionCard.tsx       2 / 3
frontend/src/components/game/HSModeState.ts       119 / 0
frontend/src/hooks/useHSGame.test.ts              151 / 0 (new)
frontend/src/hooks/useHSGame.ts                    19 / 185
frontend/src/pages/HSGameView.test.tsx             27 / 11
frontend/src/pages/HSGameView.tsx                   5 / 21
frontend/src/types/game.ts                          6 / 0
prompts/ultra_ai/hearthstone.md                     1 / 1
src/server/models.py                                3 / 0
src/server/modes/hs.py                            113 / 2
tests/server/snapshot_recorder.py                   7 / 13
tests/server/test_hs_requests.py                  546 / 0 (new)
docs/draft-door/wave-6/reports/HS-8.md            (this report)
```

`HSHeroPortrait.tsx`'s count includes the portrait re-indented inside its `DisabledReason`.

## As built

### The request

`PlayerActionRequest` (`models.py`) gains `choice: Optional[int]` ("Hearthstone Choose One option, 0-based in printed order") and `slot: Optional[int]` ("Hearthstone board place, 0 to the player's minion count; none is the right end"). `game.ts`'s request type gains `choice?`, `slot?` and `pile_name?`. `handle_action` keeps its turn and field checks and puts `choice` and `slot` in the action dict when the request has them; `apply_hearthstone_action` reads both from the payload (HS-7).

### The offers, costs and refusals (`hs.py`)

`client_fields` adds `_moves(game, viewer)` to `mode_state` when the viewer is in `session.human_players` or is an Ultra seat (`session.is_ultra_ai_player`). The bot seat and a spectator get `{"seats": ...}` only.

- **`legal`**: `legal_hearthstone_actions(game, viewer)` (empty off turn; `[]` once `game.is_game_over()`), each through `_offer`:
  - `id`: the list's stable id (`debug_id`: `play:<card>[:<target>][:c<choice>][:s<slot>]`, `hero_power[:<target>]`, `attack:<attacker>:<target>`, `attune:<card>`, `end_turn`); `type` and `label` are the list's.
  - `card_id` (a play or an attune), `attacker_id` (an attack), `target_id` (the play's `targets[0]`, the Hero Power's or the attack's `target_id`), `choice` with `option` (the option's words, `PlaySpec.options[choice].label`), `slot`: each only when the move names it.
  - `request`: `{"action_type"}` plus `card_id`, `source_id` (the attacker), `targets: [[id]]`, `choice`, `slot`, each only when the move names it. The client sends it as written with its `player_id`.
- **`costs`**: each hand card id to its `effective_cost` (the rule's price).
- **`refusals`**, by object id, for each control with no offer: a hand card with no play offer, each of the viewer's minions and its hero with no attack offer, the Hero Power with no offer. The reasons, as the engine gives them:
  - a hand card: `play_refusal(game, viewer, card_id, (), 0 if the card has options else None)` (option 0's reason for a Choose One card, since with no option every such card reads "Choose an option");
  - an attacker: the first non-None `combat_manager.attack_refusal(attacker, t)` over the enemy hero, then the enemy minions in board order (the attacker's own refusal comes first in `attack_refusal`, so it is the one shown: "It is Frozen", "It cannot attack", "It already attacked this turn", "Your hero has no weapon"; a Rush minion with no enemy minion reads "Rush attacks only minions this turn");
  - the Hero Power: `hero_power_refusal(game, viewer)`;
  - every control "Not your turn" while the other seat acts; none once the game is over.
- **Time** (`<scratch>/time_client_fields.py`: the recorder's own Hearthstone game with `client_fields` and `_moves` wrapped in `time.perf_counter`; wall time on this Mac at load average about 20, not converted to the reference machine): the person's `client_fields` 26 calls, median 6.44 ms, largest 27.02 ms; `_moves` alone median 3.54 ms, largest 21.02 ms; the bot seat's and other calls median 0.62 ms, largest 14.87 ms. The legal list's width over the game: median 4.5, largest 25.

### The hook (`useHSGame.ts`, `HSModeState.ts`)

`readHSMoves(gameState)` parses `mode_state` (a missing or malformed field reads as no offers, never an error) into `HSMoves`: `legal` (typed `HSOffer`s: `id`, `type`, `label`, `cardId`, `attackerId`, `targetId`, `choice`, `option`, `slot`, `request`) and the queries `playOffers(card)`, `attuneOffer(card)`, `attackOffers(attacker)`, `heroPowerOffers()`, `endTurnOffer()`, `playTargets(card, choice?)`, `attackTargets(attacker)`, `heroPowerTargets()`, `options(card)`, `hasPlaces(card)`, `cost(card)`, `refusal(objectId)`; `targetsOf` and `optionsOf` are exported for a set of offers. The hook returns `moves` (memoized on the state) and `send(offer)`, which posts `{...offer.request, player_id}`, applies an accepted answer's `new_state`, and answers `{ ok, reason }` (the server's message when refused; it no longer writes refusals to `ui.error`). Deleted: `canPlayCard`, `canAttuneCard`, `canUseHeroPower`, `getAttackableTargets`, `canAttack`, `parseMana`, `parseAffinity`, `sendHSAction`, the builders `playCard`, `attuneCard`, `attack`, `useHeroPower`, `endTurn`, and the then unused `opponentPlayer`, `opponentId`, `myMinions`, `opponentMinions`. End Turn sends the `HS_END_TURN` offer from the board.

### The board (`HSGameBoard.tsx`)

A move begun from a source (a hand card, an attacker, the Hero Power, End Turn) narrows its offers one question at a time (`nextStep`): several options left opens the picker; an unchosen target opens target mode; one offer left is sent. The `Pick` state is `idle`, `option` or `target`, with the offers left.

- **A drop's place**: each gap is a card zone `hs-slot-<n>` (`HSSlotGap`), drawn only while a minion card is dragged or primed; a drop or click there sends `slot` n. A drop elsewhere on the person's row takes the number of the person's minions whose centre is left of the drop's `clientX`; a click on the row with a primed card, and the inspector's Play, take the right end (the largest offered slot).
- **Targets**: a minion on either side and both heroes are card zones keyed by their ids; a hand card's drag zones are its offers' targets (and the board when some offer names none), or the board and the gaps for a minion. A minion that takes a drop stops it reaching the row. Clicking a character in target mode sends the offer at it; clicking an attacker with attack offers starts its attack; clicking the selected attacker again, Escape, or a click that changed nothing cancels.
- **The picker** (`HSChooseOne.tsx`): one button per offered option, labelled with `option`, fixed above the hand, only while choosing; the board's Escape and outside click cancel it.
- **Disabled and refused**: a hand card, own minion, own hero and the Hero Power with no offer sit in `DisabledReason` with `moves.refusal(id)`; the inspector's disabled Play carries the same reason. A send goes through `useRefusal().submit`; its reason shows in a `RefusalNote` under the control that sent it (the card, the minion, the hero, the Hero Power or End Turn).
- **Numbers**: `HSHandCard` takes `cost` (the server's) and shows the printed cost struck through beside it when they differ (green when cheaper, red when dearer; both numbers carry a title); the Hero Power shows `hero_power_cost` as sent (`HSHeroPortrait`, no `|| 2` or `?? 2`).
- The Attune button shows only while the server offers the card's attune.
- `HSGameBoard`'s props are `gameState`, `playerId`, `isMyTurn?`, `moves?`, `send?`; with no `moves` it only shows (a spectator's or a replay's board). It also keeps ten optional props typed `unknown` and read by nothing (`canPlayCard` ... `onEndTurn`), because `SpectatorGameBody.tsx` and `ReplayView.tsx`, not this unit's files, still pass them (see "What the brief asked that I did not do").

## The words at rest

Counted with `countWords` (`frontend/src/test/wordsAtRest.ts`) over the rendered board on one position: the person's turn 13, five cards in hand (Fireball, Druid of the Claw, Fire Elemental, Arcane Intellect, Mind Control), the person's Bloodfen Raptor, Thrallmar Farseer and Ancient Watcher, and the bot's River Crocolisk and Sen'jin Shieldmasta. Base (a scratch vitest at the base's board and hook): **72**. Head (the same state with its offers): **72**, the same 72 tokens in the same order. `HSGameBoard.test.tsx` holds the head's bound (`<= 72`).

## Proofs

Run from the worktree root with `PYTHONPATH=.` under `nice -n 10`; the client from `frontend/` through scratch configs that import `vitest.config.ts`/`vite.config.ts` and set `root` and `cacheDir` (`<scratch>/fe/`).

**1. Each regression test fails at the base and passes at the head.** `git diff 8ea9e5a81..HEAD -- src/server/models.py src/server/modes/hs.py | git apply -R`, then `python3 -m pytest -q -p no:cacheprovider --tb=line tests/server/test_hs_requests.py`, then `git apply` of the same patch (`git status --short` showed only the two files restored, then clean):

```
15 failed, 8 passed in 2.80s
test_hs_requests.py:162: AssertionError: assert (False, 'Choose an option') == (True, '')      (Druid of the Claw [0] and [1])
test_hs_requests.py:190: AssertionError: assert ['Wisp', 'Chi...der of Argus'] == ['Wisp', 'Def...illwind Yeti']
test_hs_requests.py:207: AssertionError: assert (False, 'Choose an option') == (True, '')      (Wrath)
test_hs_requests.py:102: KeyError: 'legal'        (the offers test, the requests test, off turn)
test_hs_requests.py:318: KeyError: 'costs'
test_hs_requests.py:335: KeyError: 'refusals'
test_hs_requests.py:371: AssertionError: assert {'costs', 'le...als', 'seats'} <= {'seats'}
test_hs_requests.py:413/424/435: AssertionError: Choose an option   (druid_of_the_claw_option, wrath_option_and_target, keeper_option_and_target)
test_hs_requests.py:447: AssertionError: assert ['Wisp', 'Bloodfen Raptor'] == ['Bloodfen Raptor', 'Wisp']
test_hs_requests.py:461: AssertionError: assert ['Wisp', 'Wis...re Elemental'] == ['Wisp', 'Fir...ntal', 'Wisp']
```

The step-1 tests and the step-2 tests fail on behaviour (the refusal, the place, the absent fields). The 8 guards pass at the base, as the brief expects: `test_each_kind_of_move_is_taken_from_its_offer[fireball_at_a_minion, fireblast_at_a_minion, armor_up, a_minion_attacks, the_hero_attacks_with_a_weapon, windfury_attacks_twice, end_turn]` and `test_attune_is_taken_from_its_offer_in_frierenrift`. Head: `23 passed in 4.70s`.

The client's regressions fail at the base by construction (the base board has no `moves` prop and the base hook no `send`); they are the rendered tests named under "Tests", each run at the head.

**2. The server tests.** Step 0.1's command (`tests/test_hearthstone_human_path.py tests/server tests/test_hearthstone_play.py tests/hearthstone/test_hs7_legal.py tests/ai/hearthstone`, `--junitxml`), base and head, compared with `suite_diff.py`:

```
base: 237 passed in 535.82s
head: 1 failed, 259 passed in 740.34s
CHANGED  tests.server.test_client_state_snapshots::test_client_state_matches_recording[hearthstone]: passed -> failure
NEW      tests.server.test_hs_requests::... (23 ids): passed
237 base ids, 260 after, 24 differences
```

The other nine `test_client_state_matches_recording[...]` pass at the head on this Mac (mtg, pokemon, yugioh, minecraft, finance, depths, cats, clankers, scp): the two optional request fields move no other mode's recording.

**3. The client.** `npx tsc --noEmit`: no output, exit 0. `npx vitest run --minWorkers=1 --maxWorkers=2`: base `Test Files 76 passed (76)`, `Tests 756 passed (756)`; head `Test Files 77 passed (77)`, `Tests 778 passed (778)`. A first head run reported `Test Files 76 passed (77)`, `Tests 777 passed (778)` with two "vitest-worker: Timeout calling onTaskUpdate" errors in `src/test/corpus/finance.test.tsx` at load average about 20; that file passed alone (`1 passed`) and in the full rerun, so it is listed as flaky under load, not counted. `npx vite build --outDir <scratch>/fe/dist-head`: exit 0 (`✓ built in 48.21s`; base `✓ built in 35.42s`). Vitest files changed: `HSGameBoard.test.tsx` (rewritten around offers: the seven seat tests kept, the one attack test now reads the offered targets), `HSGameView.test.tsx` (the hero-power test sends the offer's request; one new test; the game-over fixture carries no offers, as the server sends none), new `useHSGame.test.ts`.

**4. The rule copies are gone.** At the head:

```
git grep -n -E "canPlayCard|canAttuneCard|canUseHeroPower|getAttackableTargets|parseMana|parseAffinity|hero_power_cost \|\| 2|hero_power_cost \?\? 2" HEAD -- frontend/src/hooks/useHSGame.ts 'frontend/src/components/game/HS*' frontend/src/pages/HSGameView.tsx
HEAD:frontend/src/components/game/HSCardDetailPanel.tsx:17:function parseMana(manaCost: string | null): number {
HEAD:frontend/src/components/game/HSCardDetailPanel.tsx:49:  const manaValue = parseMana(card.mana_cost);
HEAD:frontend/src/components/game/HSGameBoard.tsx:95:  canPlayCard?: unknown;
HEAD:frontend/src/components/game/HSGameBoard.tsx:96:  canAttuneCard?: unknown;
HEAD:frontend/src/components/game/HSGameBoard.tsx:98:  canUseHeroPower?: unknown;
HEAD:frontend/src/components/game/HSGameBoard.tsx:99:  getAttackableTargets?: unknown;
HEAD:frontend/src/components/game/HSHandCard.tsx:39:  const parseMana = (manaCost: string | null): number => {
HEAD:frontend/src/components/game/HSHandCard.tsx:45:  const printedCost = parseMana(card.mana_cost);
```

The two printed-cost readers stay (4 lines). The four `HSGameBoard.tsx` lines are the inert props the spectator and replay boards still pass (below). At the base the same grep prints 61 lines: `HSCardDetailPanel.tsx` 2, `HSGameBoard.test.tsx` 5, `HSGameBoard.tsx` 23, `HSHandCard.tsx` 2, `HSHeroPortrait.tsx` 8, `useHSGame.ts` 13, `HSGameView.tsx` 8; every one but the four readers' is removed. With the follow-up patch applied in this worktree (`<scratch>/followup/followup.patch`: the HS blocks of `SpectatorGameBody.tsx` and `ReplayView.tsx` and the ten inert props), `npx tsc --noEmit` exits 0 and the grep prints only the four reader lines; the patch was then reverted (`git checkout --` of the three files; `git status --short` empty). `git grep -n canAttack HEAD -- frontend/src/hooks/useHSGame.ts frontend/src/components/game/HSGameBoard.tsx`: `HSGameBoard.tsx:97: canAttack?: unknown;` (an inert prop) and `:187: canAttack={attackTargets.length > 0}` (`HSMinionCard`'s prop, from the offers); none in the hook.

**5. The board plays every offer.** A scratch vitest (`<scratch>/stage/HSRecorded.scratch.test.tsx`, placed in the worktree for the run and removed) renders the board through `useHSGame` on five states of the head recording with the person to act (points 3, 6, 15, 16, 17), and for every offer drags the hand card to its gap or target (then picks the option and clicks the target it asks for), clicks the Hero Power (then its target), drags an attacker onto its target, or clicks End Turn, and compares the one request posted with `{...offer.request, player_id}`:

```
point 3: 11 offers, sent as offered 11; {"drag to gap":6,"drag to target":1,"click power":1,"drag attacker to target":2,"click End Turn":1}
point 6: 20 offers, sent as offered 20; {"drag to gap, click target":6,"drag to gap":6,"drag to target":2,"click power":1,"drag attacker to target":4,"click End Turn":1}
point 15: 25 offers, sent as offered 25; {"drag to target":2,"drag to gap":9,"drag to gap, click target":6,"click power":1,"drag attacker to target":6,"click End Turn":1}
point 16: 20 offers, sent as offered 20; {"drag to gap":6,"drag to gap, click target":6,"click power":1,"drag attacker to target":6,"click End Turn":1}
point 17: 24 offers, sent as offered 24; {"drag to gap":4,"drag to gap, click target":12,"click power":1,"drag attacker to target":6,"click End Turn":1}
total 100
```

The recorded game holds no Choose One card, so the committed walk (`HSGameBoard.test.tsx`, "reaches each offer of the position...") covers options too: 54 offers of a constructed position (Fireball at 7 targets, Druid of the Claw's 2 options at 4 places, Fire Elemental at 7 targets and 4 places, Arcane Intellect, Fireblast at 7 targets, two attacks into a Taunt, End Turn), each sent as offered.

**6. The contract with HS-7b.** `lights every target a Swipe's offers name and sends the one it is dropped on` reads Swipe's targets from the fixture's offers; the board has no Swipe-specific code. The wave's integration checks it on the merged head.

**7. `python3 -c "import src.server.main"`**: exit 0.

**8. suite_diff.** See "The whole suite" below.

## "What is true now", at the base and at the head

| Case | At the base | At the head |
|---|---|---|
| A person's `HS_PLAY_CARD` for Fireball with `targets: [[<enemy minion>]]` through `handle_action` | taken; the board never sent the target | taken (guard `[fireball_at_a_minion]`); the board sends it (`sends Fireball dragged onto an enemy minion with that target`) |
| A request with `choice: 1` for Druid of the Claw | dropped; refused "Choose an option" (proof 1) | taken; Taunt and 6 Health (`test_druid_of_the_claw_takes_the_option_the_request_names[1]`) |
| A request with `slot` for a minion beside two others | dropped; right end (proof 1) | Defender of Argus at `slot: 1` lands between Wisp and Yeti, both with Taunt |
| `HS_HERO_POWER` with `targets: [[<enemy minion>]]` for Fireblast | taken; the board sent none | taken (guard); the board asks for and sends it (`sends Fireblast at the target clicked...`) |
| The own hero with a weapon | never an attacker on the board | attacks by drag and by click (`attacks with the own hero while it holds a weapon`) |
| `mode_state` for the person | `{"seats": {...}}` only | `seats`, `legal`, `costs`, `refusals`; the bot seat and a spectator `seats` only |
| The Hero Power's cost after Rift Conflagration (0) | the button read 2 and the client checked 2 against the mana | reads 0 and is enabled by its offer (`shows a Hero Power that costs 0 as 0`) |
| The recorder's person | never sent `choice` or `slot`; every place of one minion was one request | sends each offer's request; plays Dire Wolf Alpha at slot 0 on turn 4 |

## Tests

### Added (all pass at the head)

- `tests/server/test_hs_requests.py` (23 ids). Regressions: `test_druid_of_the_claw_takes_the_option_the_request_names[0|1]`, `test_defender_of_argus_goes_to_the_place_the_request_names`, `test_wrath_takes_its_option_and_its_target`, `test_the_offers_are_exactly_the_legal_list_and_each_request_is_taken` (each offer's request, sent on a fresh session built the same way, is taken), `test_each_offer_names_what_the_board_needs_and_its_request`, `test_the_costs_are_what_the_rule_charges` (Fireball 4, then 1 after Preparation, in the answer's state), `test_the_refusals_give_the_rules_reasons` ("Needs 10 mana", "It is Frozen", "Hero Power already used this turn"), `test_off_turn_every_control_reads_not_your_turn`, `test_the_bot_seat_and_a_spectator_get_no_offers_costs_or_refusals`, `test_each_kind_of_move_is_taken_from_its_offer[druid_of_the_claw_option|wrath_option_and_target|keeper_option_and_target|minion_at_slot_0|fire_elemental_at_slot_1_and_a_target]`. Guards (pass at the base): `test_each_kind_of_move_is_taken_from_its_offer[fireball_at_a_minion|fireblast_at_a_minion|armor_up|a_minion_attacks|the_hero_attacks_with_a_weapon|windfury_attacks_twice|end_turn]`, `test_attune_is_taken_from_its_offer_in_frierenrift`.
- `frontend/src/hooks/useHSGame.test.ts` (4): the queries answer from the offers alone; a state without moves offers nothing; `send` posts the request unchanged with the player id and applies the accepted state; a refused send answers the server's reason and keeps the state.
- `frontend/src/components/game/HSGameBoard.test.tsx`, new (17): Fireball dragged onto an enemy minion; only Fireball's targets lit while dragged; Fireball from the inspector (target mode, Escape, click); Fire Elemental dropped in gap 1 then its target; Druid of the Claw's two options in the card's words; Fireblast's target mode; a Hero Power with no target; the hero's weapon attack by drag and by click; a Windfury minion's second attack; Ancient Watcher not an attacker and "It cannot attack" on hover; Mind Control's "Needs 10 mana" on hover; a discounted card's current and printed cost, and it plays; a 0-cost Hero Power reads 0; a refused send's reason at the Hero Power; Swipe's offered targets; the words at rest `<= 72`; every offer of the position reached.
- `frontend/src/pages/HSGameView.test.tsx`, new (1): `shows a refused move's reason at its control, not in the sidebar`.

### Changed (same id)

- `HSGameBoard.test.tsx`: `holds only minions in the rows...`, `draws one icon per secret...`, `draws each weapon...`, `names the opponent's class...`, `names the armor badge`, `renders a state from before mode_state...` render through the new props (the last also checks End Turn is disabled with no offer); `offers only the opponent's minions and hero as attack targets` became `offers only the targets the server offers: a weapon or a secret is not one` (it read `getAttackableTargets`, now deleted).
- `HSGameView.test.tsx`: `sends the hero power with no DOM event and no targets` became `sends the hero power as its offer's request, with no DOM event in it` (the body is exactly `{action_type: "HS_HERO_POWER", player_id}`); `ends with Rematch and Back to Draft...` gives its game-over state no offers.

### Deleted

None.

### Tests the change flips, in files not owned

- `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[hearthstone]`: passed → failure (commits `7277b16e2` and `62e6225d4`). Cause: the person's `mode_state` gains `legal`, `costs` and `refusals`, and the recorded person now sends each offer's request (a minion's place included). New expectation: the head recording (below), re-recorded with `--write` by the wave's integration. Nothing was written or committed here.

## The recording

Recorded to scratch with `PYTHONHASHSEED=0 python3 -m tests.server.snapshot_recorder hearthstone --out <scratch>/rec/hearthstone.<base|mid|head>.json`: `base` at the base source, `head` at the head, and `mid` at the head's server with the base's `_hs_move` (to separate the two causes). Compared whole, entry by entry, ids renumbered as recorded (`<scratch>/recdiff.py`).

- **base → mid: the person's states gain the three fields, and nothing else.** With `legal`, `costs` and `refusals` dropped from `mid`, the 56 entries are identical. Without dropping them, the only differences are those three keys, present in the 28 human-viewer entries (27 decision points and the end); the bot viewer's entries are unchanged.
- **mid → head: the game moves from the first place the person now sends.** Equal through point 3. At point 3 (turn 4) the person's first offer is "Play Dire Wolf Alpha in slot 0": the head sends it with `slot: 0` and the minion lands left of Voidwalker; the base's request had no slot, so it landed at the right end. From point 4 on, the boards, logs, offers and later moves differ (Dire Wolf Alpha's neighbours differ). The game ends at point 25 (26 points, 52 entries) instead of point 27 (28 points, 56 entries), with the same winner (the person) on the same turn (12). The recorded game holds no Choose One card, so no option enters it.

The other nine modes: their recording tests pass at the head on this Mac (proof 2), so each equals its committed fixture, which is the base's.

## The whole suite (proof 8)

At the code head `9c4076672`, on the suite box, with this unit's copy of the script (see "What the brief asked that I did not do"); the base files are the coordinator's, made at `910384974`:

```
SUITE_TOOLS=<scratch>/hd/base6 <scratch>/hd/w6/HS-8/remote_suite_hs8.sh <worktrees>/hd-w6/HS-8 <scratch>/hd/w6/HS-8 HS-8-after
after: 251 failed, 19915 passed, 223 skipped, 156 xfailed, 50 warnings in 2550.80s (0:42:30)
base:  249 failed, 19894 passed, 223 skipped, 156 xfailed
python3 <scratch>/hd/base6/suite_diff.py base.xml after.xml --direct base_direct.txt after_direct.txt
CHANGED  tests.server.test_client_state_snapshots::test_client_state_matches_recording[hearthstone]: passed -> failure
CHANGED  tests.test_auto_repair::test_verify_fix_runs_pytest_when_test_exists: passed -> failure
NEW      tests.server.test_hs_requests::... (23 ids): passed
20522 base ids, 20545 after, 25 differences
```

No test was deleted (no `--deleted`); the direct-run files show no difference. Each differing non-new id, rerun on this Mac twice at the base (`hd-bots`, read-only, at `8ea9e5a81`) and twice at the head:

```
base run 1: 2 passed in 84.99s
base run 2: 2 passed in 90.11s
head run 1: FAILED tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[hearthstone]
head run 1: 1 failed, 1 passed in 80.82s
head run 2: FAILED tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[hearthstone]
head run 2: 1 failed, 1 passed in 75.41s
```

The recording test is the brief's named flip (above). `test_verify_fix_runs_pytest_when_test_exists` passes at the base and at the head on this Mac, twice each; it fails only on the box, where CORE-4 and CORE-5 found it failing at the base too this wave (it runs `python3 -m pytest` in a subprocess, which the box's environment fails at once). This unit changes nothing it reads; it is not counted. The commit after the code head adds only this report (a file under `docs/`).

## For FE-5

`HSGameView.tsx` at the head around `handleConcede` (unchanged by this unit; lines 114-124 are the hook's wiring this unit changed):

```tsx
  const {
    gameState,
    playerId,
    isConnected,
    myPlayer,
    isMyTurn,
    moves,
    send,
    setError,
    error,
  } = useHSGame();
  ...
  // Concede handler
  const handleConcede = useCallback(async () => {           // line 175
    if (!matchId || !playerId) return;
    if (!confirm('Are you sure you want to concede?')) return;

    try {
      await matchAPI.concede(matchId, playerId);
      navigate(DRAFT);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to concede');
    }
  }, [matchId, playerId, navigate, setError]);

  const leaveToDraft = useCallback(() => navigate(DRAFT), [navigate]);   // line 187
```

The Concede button is at line 274. The board no longer writes refusals to `ui.error`; the sidebar's error panel shows only what the socket reports and `setError` callers such as the concede.

## For HS-10

No kit part was missing. Two things a later board unit meets: `DisabledReason` wraps a face that already has its own hover (the card panel), so both show on hover, and its span adds a second tab stop beside the face's own `role="button"` (FE-5 holds `DisabledReason` beside a face's own tooltip this wave). The target-mode prompt ("Choose a target · Esc to cancel", 6 words) and the picker are not at rest; HS-10's log and paced bot turn can sit beside them.

## What the brief asked that I did not do

- **The four inert props in proof 4's grep.** Removing the board's old props breaks the type check of `frontend/src/components/spectator/SpectatorGameBody.tsx` and `frontend/src/pages/ReplayView.tsx`, which pass all eleven to a read-only HS board. Neither file is this unit's (YGO-6 holds both this wave for two YGO props; the brief names neither). So `HSGameBoard` keeps ten optional props typed `unknown`, read by nothing. The patch that ends it is `<scratch>/followup/followup.patch` (64 lines: delete the HS board's eleven props in both callers and `noopEmpty` in `SpectatorGameBody.tsx`, and the ten inert props); proved in this worktree: `tsc --noEmit` exit 0 and proof 4's grep prints only the readers' four lines.
- **The base run of the nine other recordings** was not made separately: their recording tests pass at the head against the committed fixtures (the base's), which shows the same.
- **The suite's label and script.** The run's `remote_suite.sh ... after` was replaced by this unit's copy `<scratch>/hd/w6/HS-8/remote_suite_hs8.sh` with the label `HS-8-after` (results copied to `after.xml`, `after_direct.txt`). Two reasons: the label `after` names one worktree and one output folder on the box for every unit, and HS-7b and YGO-14 ran beside this unit; and the box's repository hands a new worktree a YARD-only sparse checkout (the first run, label `HS-8-after` with the unchanged script, collected nothing: "No files were found in testpaths", 10 collection errors, all 17 direct files missing; kept in `<scratch>/hd/w6/HS-8/broken-run/`). The copy, as CORE-5's, sets the worktree's sparse list to the run's (`src tests frontend/src frontend/public/sounds scripts docs data prompts codex-pokemon-strategy .claude`).

## Breaks met that belong to another unit

- YGO-6 or the next owner of `SpectatorGameBody.tsx` and `ReplayView.tsx` (or the wave's integration): drop the HS board's eleven old props and `noopEmpty`, then the ten inert props in `HSGameBoard.tsx` (the follow-up patch above).
- The coordinator: on the suite box a new worktree of the box's repository comes out YARD-only sparse, so `remote_suite.sh` as handed out collects no tests; and its label `after` is one worktree and output folder for every unit.
- The next owner of `tests/server/snapshot_recorder.py`'s docstring: its line "Hearthstone, Pokemon, Yu-Gi-Oh: the engine's legal-action packet ... turned into the request the client would send" now reads, for Hearthstone, as the person's `mode_state.legal` offers sent as their requests (this unit held `_hs_move` only).
- PKM-7, YGO-6, SCP-8, DEP-10 (recorder patches against this unit's recorder): `_hs_move` changed only within its own body; no shared helper moved.
- Not a unit's: the first full vitest run at load average about 20 timed out a worker RPC in `src/test/corpus/finance.test.tsx` (passes alone and in the rerun).
