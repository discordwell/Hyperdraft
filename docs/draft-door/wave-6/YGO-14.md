# YGO-14: Yu-Gi-Oh! cards a person meets wrong in the served decks

Wave 6. Built from `hd-bots` at `910384974` (wave 5 merged with its closing and its landing); not a late unit. Depends on YGO-5 (wave 5, merged: the target declarations `YgoTarget` and the engine's refusals). Builds beside YGO-6 (the client and the server mode; an early unit too). YGO-7 (the legal list and the synchronous `apply`) is a late unit, cut from the wave's branch after every early unit, this one included, has merged there (the checker, 2026-12-15); the three file lists are disjoint. Two contracts with them: the activation rule of step 1, which YGO-7's engine and legal list read and YGO-6's server sends, and the reason words of step 2. YGO-7 checks both on its cut with your real cards; YGO-6's server side meets yours on the merged head, where the wave's integration checks it (PLAN §4.5). Later units that build on it: YGO-8 (wave 7, the response window), YGO-9 (wave 8, every other blank card). Plan: `docs/draft-door/PLAN.md` §4.7 row YGO-14, §4.14 item 16, §4.5 (the two contracts). Brief written 2026-12-15; every line number below was read at `910384974`.

## Goal

The owner asked for the breaks a player meets to be fixed, under "normal mechanics": the mechanics a card player expects work as printed (PLAN §3.6). In the eight Yu-Gi-Oh! decks the Draft door serves, a person meets cards that do not do what they print: six targeted cards are blank, Brain Control keeps the monster for good, Stamping Destruction ignores its condition, and three monster effects pay a cost the engine picks, or resolve when they cannot pay it. This unit makes each of these cards do what it prints, on the target the person names, and lets the controller choose what a cost takes.

What a player sees when it is done (the pickers on screen are YGO-6's, which meet this unit on the merged head, and the refusals in the legal list are YGO-7's, cut after you merge):

- **Six targeted cards work.** Book of Moon turns the target face-down in Defense Position. Enemy Controller changes the target's battle position, or tributes one of your monsters to take control of the target until the End Phase. Snatch Steal takes control of the equipped monster while it stays on the field, and its owner gains 1000 LP in each of their Standby Phases. Call of the Haunted revives a monster from your Graveyard, and that monster is destroyed when the trap leaves the field. Sword of Dark Destruction gives a DARK monster +400 ATK and -200 DEF. Interdimensional Matter Transporter banishes your face-up monster and returns it at the End Phase. Today each of the six has no `resolve` and no effect: it goes to the Graveyard (or sits on the field) and nothing happens.
- **Brain Control gives the monster back at the End Phase**, and it can be aimed only while you have a free Monster Zone. Today the monster stays yours for the rest of the game (`ygo_optimized.py:1125-1160`, the docstring says so), and with a full zone the resolve takes the monster out of its zone and puts it nowhere (`:1141-1159`; read, not run).
- **Stamping Destruction needs a Dragon.** Today it destroys and burns without one (`:1726-1744`).
- **A cost is the controller's choice, and an unpayable cost stops the activation.** Armed Dragon LV5 and LV7 discard the first monster in the hand (`_first_monster_in_hand`, `:1591-1602`), and Tribe-Infecting Virus the first card (`_discard_random_from_hand`, `:100-108`, which, despite its name, takes `hand.objects[0]`). After: each card names what its cost takes and when it cannot be paid, the person picks the card, and with no card to pay the card says why.

## Read first

- `CLAUDE.md` (the three levels of a dead mechanic: effect, mechanism, AI) and `ARCHITECTURE.md` (the Yu-Gi-Oh! section).
- PLAN: §1.3 (an action carries its targets and choices: "never a later prompt the bot cannot see"); §2.1 (the proof rule); §3.1, the Yu-Gi-Oh! row; §3.5 item 1-3 (a card's behavior test names the sentences it proves; this unit's tests are the first under `tests/cards/yugioh/`); §3.6; §4.2 ("Files", "Machine", "Proof words", "A test that fails at the base", "Recordings", "Tests a deliberate change flips", "New test files", "Proof greps"); §4.3 (the rows for `src/engine/pipeline/**`, `types.py`: not yours); §4.5 (wave 6 and the two contracts); §4.7 rows YGO-5 to YGO-9 and YGO-14; §4.14 item 16; §7 "Left as they are".
- `docs/draft-door/games/yugioh.md` §6 item 12 (the blank-card census) and §7 U9 (lines 491-516). Its line numbers are from `c86569bdf`; this brief's win.
- `docs/draft-door/games/yugioh.play.md` break 5 (card text the game does not apply).
- Reports: `wave-5/reports/YGO-5.md` whole, above all "As built" (`YgoTarget`, `ygo_targets`, each card's declaration, the activation checks in order, Lava Golem's procedure) and "Breaks for other units" (the YGO-9 lines, which are now this unit's); `wave-5/YGO-5.md` (its brief, the model for this one); `wave-5/reports/INTEGRATION.md`, the intake's "Yu-Gi-Oh!" lines (202-209) and the closing's recording row for `yugioh`.
- The code at `910384974`:
  - `src/engine/yugioh_turn.py` (read only, YGO-7's this wave): `YgoTarget` and `ygo_targets` (`:36-66`); `_normal_place` (`:604-649`: a monster whose card declares `YgoTarget`s is summoned only by its own procedure, so a monster's effect must never declare one); `_target_refusal` (`:827-845`); `_do_activate_spell` (`:849-919`: the order is checks, targets, `resolve`, then the move; an Equip's `equipped_to` is set after `resolve`, `:904-905`); `_do_activate_trap` (`:923-973`: a Continuous Trap stays face-up on the field); `_do_activate_monster_effect` (`:1012-1067`: it puts the action's `targets` into the event's payload and accepts a monster when one of its interceptors' filters hears the event); `_enter_phase` (`:310-317`: `PHASE_CHANGE` with `phase` `"end"` begins the End Phase).
  - `src/engine/yugioh_helpers.py` (read only, YGO-6's this wave): `make_ygo_ignition_effect` (`:177-202`: its handler calls `effect_fn(obj, state)` and never passes the event, so an effect built with it cannot read the activation's picks); `make_ygo_equip_boost` (`:235-259`); `revive_from_graveyard` (`:354-407`); `make_ygo_standby_trigger` (`:410-443`); `destroy_spell_trap` (`:500-540`); `emit_lp_change` (`:473-497`).
  - The cards: `ygo_classic.py:233-237` (Book of Moon), `:346-350` (Enemy Controller), `:488-492` (Interdimensional Matter Transporter); `ygo_starter.py:414-418` (Sword of Dark Destruction), `:502-506` (Call of the Haunted); `ygo_optimized.py:100-108` (`_discard_random_from_hand`), `:462-513` (Tribe-Infecting Virus), `:812-838` (Snatch Steal), `:1125-1176` (Brain Control and its declaration), `:1591-1683` (Armed Dragon LV5 and LV7), `:1726-1752` (Stamping Destruction). The pattern for an interceptor built in the card file: Masked Dragon (`:1685-1715`).
  - `src/cards/yugioh/decks.py` (`YGO_DECKS`, the eight served decks).
  - The test helpers to copy: `tests/test_yugioh_battle.py:26-56` (`_game`, `_place`) and `tests/test_yugioh_server_path.py` (a live session with `new_match("yugioh")`).

## Files you own

- `src/cards/yugioh/ygo_starter.py`: Sword of Dark Destruction, Call of the Haunted, the new `YgoActivation` (step 1), and the `what` of each `YgoTarget` the file declares (step 2).
- `src/cards/yugioh/ygo_classic.py`: Book of Moon, Enemy Controller, Interdimensional Matter Transporter, and the `what` of each `YgoTarget` it declares.
- `src/cards/yugioh/ygo_optimized.py`: Snatch Steal, Brain Control, Stamping Destruction, Armed Dragon LV5 and LV7, Tribe-Infecting Virus, `_first_monster_in_hand` and `_discard_random_from_hand` (both go, step 4), and the `what` of each `YgoTarget` it declares.
- New `tests/cards/yugioh/` (`tests/conftest.py` gives the folder to the yugioh domain, §4.2 "New test files"): `test_ygo14_cards.py` or one file per card, as you like, and a shared rig if you need one.
- Your report: `docs/draft-door/wave-6/reports/YGO-14.md`.

## Scope against the plan's row

The row names the three card files and new behavior tests. This brief changes it in four places:

1. **The form YGO-7 reads (step 1).** The row says each cost card "says when its cost cannot be paid, in the form YGO-7 reads". No such form exists at the base, and `yugioh_turn.py` is YGO-7's, so the form is a duck-typed attribute on the card definition, defined once here and once, in the same words, in YGO-7's brief and YGO-6's: `card_def.ygo_activation`. It also carries Enemy Controller's two modes, which one `YgoTarget` list cannot say (the engine takes exactly the declared count, `_target_refusal`, `:835-837`, and the modes take one target and two).
2. **The reason words (step 2).** YGO-7 shortens the template of a target refusal (PLAN §4.7 row YGO-7: Monster Reborn's reads 16 words today); half of each reason is the card's `what`, which sits in these files. This unit trims every `what` in its three files to at most 8 words, so the reason YGO-7's template builds stays within 10.
3. **Choices left to the card, named.** Tribe-Infecting Virus's declared Type and Armed Dragon LV5's destroyed monster stay the card's own pick (today's rules: the most common Type among the opponent's face-up monsters; the strongest opposing monster the discard can destroy). The row asks only for the discard. A person's own Type is a second choice the request has no field for; list both for YGO-9.
4. **Found while writing this brief** (step 0 reproduces each): Armed Dragon LV7's text says "destroy all face-up monsters with ATK <= discarded monster's ATK", while its code destroys only the opponent's (`:1662-1667`); Tribe-Infecting Virus's code destroys the declared Type on both sides (`:483-489`) as its text says. Text and code are made to agree as the real card reads (LV7: the opponent's monsters), and the text names it.

What stays YGO-9's (wave 8): every other blank card in the served decks (Kuriboh, Cost Down, Giant Germ's two copies, and the rest of `yugioh.md` U9's list). A helper this unit needs in `yugioh_helpers.py` (YGO-6's file this wave) is not added there: write it in the card file and name it in the report.

## Do not touch

- `src/engine/yugioh_turn.py` and `src/engine/yugioh_legal_actions.py` (YGO-7), `src/engine/yugioh_helpers.py` and `src/server/modes/ygo.py` (YGO-6), `src/engine/types.py` and `src/engine/game.py` (no unit; `make_ygo_spell` and friends take no new argument, so the card files set attributes after building a card, as YGO-5 did), `src/engine/pipeline/**`.
- `src/ai/yugioh_adapter.py` (YGO-11 deletes it). The legacy bot sends no picks for a monster's effect (`_pick_monster_ignition`, `:644-684`), so a card with a cost must still resolve with none sent (step 1's default pick).
- `src/cards/yugioh/beyond/**` (ask 5), `decks.py`, every card this brief does not name.
- `tests/server/**`, `tests/fixtures/**`, every frontend file. Never commit a recording.
- The other `tests/test_yugioh*.py` and `tests/test_ygo_*.py` files: a test this unit's change flips is named in the report with its new expectation (§4.2), not edited.

## The activation rule (the contract with YGO-6 and YGO-7)

Written the same in the three briefs. Neither of the other two units imports the class; both read the attribute by name.

```python
# src/cards/yugioh/ygo_starter.py
@dataclass(frozen=True)
class YgoActivation:
    """How a card's activation takes its picks when a list of YgoTargets cannot say it: a cost
    paid with a card its controller chooses (Armed Dragon, Tribe-Infecting Virus), or a choice
    of modes (Enemy Controller). Set as ``card_def.ygo_activation``; read by name by the engine
    (yugioh_turn.py, yugioh_legal_actions.py) and the server (modes/ygo.py). A card that has one
    declares no YgoTarget in ``target_requirements``.

    The picks travel in the activation's ``targets``, cost picks first, then the effect's own
    targets. Both functions are pure and module-level, so a fork or a pickle keeps them."""
    options: Callable[[GameState, str, GameObject], list[list[str]]]
    # Every `targets` list the activation takes now, for the player choosing and the card, in a
    # stable order (by card name, then zone and slot; never by id); [] when none is legal now.
    refusal: Callable[[GameState, str, GameObject, list[str]], Optional[str]]
    # Why this activation with these `targets` cannot be made now, in at most 10 words a person
    # reads ("Armed Dragon LV5 needs a monster in your hand."); None when it can. An empty
    # `targets` is taken when `options` is not empty: the card then pays with `options(...)[0]`
    # (the legacy bot sends no picks; a person's client always sends one).
```

- The engine (YGO-7) calls `refusal` in `_do_activate_spell`, `_do_activate_trap` and `_do_activate_monster_effect` after its own zone and turn checks and before anything moves, turns face-up, resolves or spends a once-per-turn mark, and refuses with the reason it returns; the legal list lists one activation per entry of `options`, and none when it is empty.
- The server (YGO-6) sends, for each of the viewer's own cards that has one, `options` with the names of the ids, so the client offers them as choices.
- The card's own `resolve` or effect reads its picks from the event's `targets` (`event.payload['targets']`), and checks them with its own `refusal` before it acts, doing nothing on a refused list: at this unit's head the engine does not call `refusal` yet, and YGO-7's head, cut after you merge, does.

## Change

Commit each green step on its own.

### Step 0. Reproduce at the base

Keep each output in your scratch folder (`<scratch>/hd/w6/YGO-14/`; keep `notes.md` there and add to it as you go).

1. `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_yugioh*.py tests/test_ygo_*.py tests/test_beyond_kamigawa*.py tests/ai/yugioh` and record its last line (the base's count, for proof 2).
2. A census of the eight `YGO_DECKS`: for each card this brief names, the decks that hold it and how many copies. Paste it.
3. An engine probe on a game built as `tests/test_yugioh_battle.py:26-56` builds one, moves sent through `turn_manager._execute_action`. Write what each does at the base: Book of Moon at an opposing face-up Luster Dragon; Enemy Controller with one target and with two; Snatch Steal at an opposing monster (who controls it after, and after a Mystical Space Typhoon destroys Snatch Steal); Call of the Haunted set on an earlier turn, aimed at a monster in your Graveyard; Sword of Dark Destruction at a face-up DARK monster (its ATK through `get_ygo_atk`); Interdimensional Matter Transporter at your face-up monster; Brain Control at an opposing monster, then the turn run to its End Phase (who controls the monster; the next turn's controller); Brain Control with your Monster Zone full; Stamping Destruction with no Dragon on your field; Armed Dragon LV5's effect with two monsters in the hand (which one is discarded) and with none (does it resolve, and is its once-per-turn mark spent); the same for LV7; Tribe-Infecting Virus with an empty hand and with three cards.
4. The bot census at the base: every ordered pairing of the eight decks, game `i` (0 to 63) seeded `random.seed(1000 + i)` and `state.rng_seed = 1000 + i`, both seats `YugiohAIAdapter(difficulty="hard")` behind `SeatAdapters` (`modes/ygo.py:41-57`), until the game ends or 60 turns; then four seeds per pairing (256 games), as YGO-5's step 10 ran it (its report, proof 6). Count, for each card this brief names, its activations the engine took, its activations the engine refused (no events), and what each did (a control change, a revive, a boost, a banish and its return). Keep the script in your scratch folder; do not commit it.
5. Record the Yu-Gi-Oh! client state: `python3 -m tests.server.snapshot_recorder yugioh --out <scratch>/hd/w6/YGO-14/yugioh.base.json`. It must equal the committed fixture.

### Step 1. `YgoActivation`, and the three costs (Armed Dragon LV5 and LV7, Tribe-Infecting Virus)

1. Add `YgoActivation` to `ygo_starter.py` as the contract above reads.
2. Each of the three monsters gets `card_def.ygo_activation`:
   - Armed Dragon LV5 and LV7: `options` is one list per monster card in the controller's hand, `[that card's id]`; `refusal` returns "{name} needs a monster in your hand." when there is none, and "{name} discards a monster from your hand." when `targets` names a card that is not one (or more than one card).
   - Tribe-Infecting Virus: the same with any card in the hand: "Tribe-Infecting Virus needs a card in your hand." / "Tribe-Infecting Virus discards a card from your hand.".
3. Their effects read the event. `make_ygo_ignition_effect` does not pass it (`yugioh_helpers.py:194-196`), so each of the three builds its interceptor in the card file, as Masked Dragon does (`ygo_optimized.py:1685-1715`): the same filter as `make_ygo_ignition_effect`'s (`YGO_ACTIVATE_MONSTER_EFFECT` with `monster_id` equal to the card, `:186-192`), `duration='until_leaves'`, and a handler that reads `event.payload['targets']`, checks them with the card's `refusal` (an empty list takes `options[0]`), discards the picked card through `YGO_SEND_TO_GY {card_id, from_zone: hand_<pid>, reason: 'cost', player}` and then does the effect, reading the discarded card's ATK. The engine's check that a monster has an effect to activate (`yugioh_turn.py:1057-1061`) keeps accepting them, since the new filter hears the same event.
4. `_first_monster_in_hand` and `_discard_random_from_hand` lose their callers and go (proof 5's grep first).
5. Armed Dragon LV7's text and code agree (scope item 4).
6. Behavior tests, each through `_execute_action` (fails at the base unless named): Armed Dragon LV5 with `targets=[the second monster in hand]` discards that monster, not the first, and destroys an opposing face-up monster with ATK at or under the discarded one's; LV7 the same, every such opposing monster; Tribe-Infecting Virus with `targets=[the third card]` discards that card and destroys the face-up monsters of the declared Type; with no pick, each discards `options[0]` (a guard for the legacy bot, which passes at both for LV5 and LV7 when the first monster in hand is also the first option; say which); `ygo_activation.refusal` with an empty hand returns each card's reason, and its `options` is `[]`; a direct call of the effect with an empty hand and the engine's activation gives no discard and no destruction (at this head the engine still spends the once-per-turn mark: name it as YGO-7's in the report). Commit.

### Step 2. The words of each `what`

Every `YgoTarget.what` in the three files is at most 8 words, so YGO-7's template ("Pick {what}." for a missing target) reads at most 10. Monster Reborn's today is 10 words ("a monster in either Graveyard, with room on your field"); yours might read "a Graveyard monster, with a free Monster Zone". A test reads every `YgoTarget` of every card in the eight served decks and fails on a `what` over 8 words (fails at the base on Monster Reborn and Premature Burial). Commit.

### Step 3. The six blank targeted cards

Each gets a `YgoTarget` declaration (Enemy Controller a `YgoActivation`) and the effect its text prints, through the play path the engine runs today. Each reproduced in step 0 first.

| Card | File | Legal target (the declaration) | What it does |
|---|---|---|---|
| Book of Moon (Quick-Play) | `ygo_classic.py` | a face-up monster on the field | turns it face-down in Defense Position (`ygo_position = 'face_down_def'`, `face_down = True`, `turns_set = 0`), with a `YGO_POSITION_CHANGE` event |
| Enemy Controller (Quick-Play) | `ygo_classic.py` | `YgoActivation`: mode 1, `[a face-up monster your opponent controls]`; mode 2, `[a monster you control, a face-up monster your opponent controls]` | mode 1 changes the target's battle position; mode 2 tributes the first id (to its owner's Graveyard, `YGO_SEND_TO_GY` reason `tribute`) and takes control of the second until the End Phase, as Brain Control does (step 4) |
| Snatch Steal (Equip) | `ygo_optimized.py` | a face-up monster your opponent controls, with a free Monster Zone | takes control of it; while Snatch Steal stays on the field the monster stays yours; when Snatch Steal leaves the field, control returns to the monster's owner; when the monster leaves the field, Snatch Steal goes to its owner's Graveyard; the Standby gift (`:812-830`) stays |
| Call of the Haunted (Continuous Trap) | `ygo_starter.py` | a monster in your Graveyard, with a free Monster Zone | Special Summons it in Attack Position (`revive_from_graveyard`); when Call of the Haunted leaves the field, that monster is destroyed |
| Sword of Dark Destruction (Equip) | `ygo_starter.py` | a face-up DARK monster on the field | +400 ATK and -200 DEF while equipped (`make_ygo_equip_boost` reads `equipped_to`; check it at the base) |
| Interdimensional Matter Transporter (Normal Trap) | `ygo_classic.py` | a face-up monster you control | banishes it; at the End Phase of the same turn it returns to its controller's Monster Zone in its earlier position (to its owner's Graveyard if no zone is free, the brief writer's reading of the official rule, a guess) |

How an Equip's link and a delayed return are kept is yours: interceptors built in the card file (with `duration` and `uses_remaining` as the pipeline offers), or state on the card's `GameObject`. Whatever you choose must survive a fork: no closure may reach the live game, and the core's `closure_census` on a fork made between the activation and the End Phase finds nothing pointing into the original (a test). A delayed return listens for `PHASE_CHANGE` with `phase == "end"` (`yugioh_turn.py:310-317`) and fires once.

Behavior tests through `_execute_action`, one per card, each with the sentences of its text it proves named in its docstring (PLAN §3.5 item 2; the `@covers` census is the wiki unit's), each failing at the base: the state a person sees after the activation (zone, controller, position, ATK and DEF through `get_ygo_atk` and `get_ygo_def`, LP), and for the cards with an ending (Snatch Steal destroyed by Mystical Space Typhoon, Call of the Haunted destroyed, Interdimensional Matter Transporter at the End Phase, Enemy Controller's mode 2 at the End Phase) the state after it, the End Phase reached by running the turn manager's own End Phase (`_enter_phase(pid, YGOPhase.END)` or a turn played through `run_turn` with handlers that end the phase). A refusal test per card where the declaration refuses: Book of Moon at a face-down monster, Sword of Dark Destruction at a non-DARK monster, Call of the Haunted with an empty Graveyard, each refused by `_target_refusal` with nothing moved. Commit.

### Step 4. Brain Control and Stamping Destruction

1. **Brain Control.** Its declaration (`:1171-1176`) adds "with a free Monster Zone" (its `legal` checks the activating player's zone), so a full zone refuses the activation before the 800 LP is paid (the engine checks targets before `resolve`). At the End Phase of the same turn the monster returns to the player who controlled it before, in a free zone of theirs, or to its owner's Graveyard when none is free (a guess at the official rule; say so in the text only if the card prints it). Enemy Controller's mode 2 uses the same return.
2. **Stamping Destruction.** Its target's `legal` also checks that the activating player controls a face-up Dragon, and its `what` says so ("a Spell or Trap, while you control a Dragon", within step 2's 8 words), so without a Dragon the activation is refused with that reason. Its 500 damage goes through `emit_lp_change` (`yugioh_helpers.py:473-497`) instead of setting `lp` by hand (`:1734-1744`), as every other burn does; check that the event payloads a person's log reads stay the same, and name any difference.
3. Regression tests (each fails at the base): Brain Control's monster is back under its former controller after the End Phase of the turn it was taken, and on the next turn its former controller can attack with it; Brain Control with the activating player's Monster Zone full is refused and LP stays; Stamping Destruction with no Dragon is refused, nothing destroyed and no LP lost; with a face-up Dragon it destroys the target and burns 500 (a guard that passes at both). Commit.

### Step 5. A person's choice through the server, and the bot

1. Through a live session (`tests/server/test_mode_loop.py`'s `new_match("yugioh")` and `wait_for_human_turn`, cards placed as `tests/test_yugioh_server_path.py` places them; close the session in the test): the person's face-up Tribe-Infecting Virus sent as `YGO_ACTIVATE` with `targets=[[the person's third hand card]]` discards that card and answers `(True, "")` (fails at the base: the first card goes). The server already sends `targets[0]` whole as the activation's `targets` (`modes/ygo.py:178-190`), so no server change is needed; the picker on screen is YGO-6's.
2. Rerun step 0.4's census at your head. Report, base beside head, each named card's activations taken and refused, and what each did. A card the legacy bot never activates is AI-dead at level 3 (`CLAUDE.md`); name it with its count for YGO-10 and YGO-11, and show the effect works through its behavior test. A card whose refusals rose (the bot aims Brain Control at a full zone, say) is named with its count for YGO-11; the bot is not yours to change. Commit.

## Open items the planner gave this unit

| Item | Found by | Step |
|---|---|---|
| Six targeted cards are blank (Book of Moon, Enemy Controller, Snatch Steal, Call of the Haunted, Sword of Dark Destruction, Interdimensional Matter Transporter) | YGO-5 | 3 |
| Brain Control's control does not end at the End Phase; with a full Monster Zone it loses its target (read, not run) | YGO-5 | 4 |
| Stamping Destruction ignores "If you control a Dragon" | YGO-5 | 4 |
| Armed Dragon LV5 and LV7 and Tribe-Infecting Virus resolve when their cost cannot be paid, and pay it with a card the engine picks | YGO-5 | 1 |
| Found while writing this brief: Armed Dragon LV7's text and code disagree on whose monsters it destroys | brief writer | 1 |

## Proofs

Run each from your worktree root with `PYTHONPATH=.`.

1. **Each regression and behavior test fails at the base and passes at your head** (PLAN §4.2's method): `git diff 910384974..HEAD -- src/cards/yugioh | git apply -R`, run `tests/cards/yugioh`, then `git checkout -- src/cards/yugioh` and check `git status --short` is clean. Paste both runs as a table (test, base, head), and name the guards that pass at both.
2. **The Yu-Gi-Oh! tests.** `python3 -m pytest -q -p no:cacheprovider tests/test_yugioh*.py tests/test_ygo_*.py tests/test_beyond_kamigawa*.py tests/ai/yugioh tests/cards/yugioh` gives step 0.1's count plus your new tests; every test whose outcome changed is named with its cause (a test that asserted the old blank or the first-card discard, say), with its new expectation, and not edited.
3. **Imports and pickling.** `python3 -c "import src.server.main"` and `python3 -c "import src.cards.yugioh, src.cards.yugioh.decks, src.cards.yugioh.beyond.kamigawa, src.ai.yugioh_adapter"` exit 0. A test pickles (`cloudpickle.dumps` then `loads`) a game holding each changed card on the field, with a pending End Phase return, and the copy's return still fires on the copy only.
4. **The contract.** A test reads every card in the eight served decks: a card with `ygo_activation` declares no `YgoTarget`; each `options` list's ids exist and each passes `refusal` (`None`); a monster card declares no `YgoTarget` but Lava Golem (whose declaration is its summon procedure).
5. **Nothing deleted has a caller.** `git grep -n -w -e _first_monster_in_hand -e _discard_random_from_hand HEAD -- src tests scripts` prints nothing at your head; at the base it prints exactly the lines this unit removes (proof greps, §4.2: run it at the base and paste both).
6. **The bot runs.** Step 5.2's table and the 64-game run's last line; every game ends.
7. **Lint.** `ruff check --no-cache --select F --output-format concise` on each file you edited reports no more than at the base (read the base's count first); your new files report none.
8. **The recording**, as under "Recordings".
9. **suite_diff** (PLAN §2.1), as under "Rules". The allowed differences: your new ids, all passed; `test_client_state_matches_recording[yugioh]` if your recording changed, on purpose; every other changed id named with its cause.

## What must not change

- The other nine games: no file of theirs, their recordings, the Depths event log.
- Every card this brief does not name; Beyond Kamigawa's cards; the cards YGO-5 declared, apart from the length of their `what` (step 2) and Brain Control's and Stamping Destruction's rules (step 4).
- The engine's order: checks, targets, `resolve`, the move (`_do_activate_spell`); a battle's events and payloads (YGO-4's report, "As built").
- A bot seat's choices: the legacy bot sends what it sends today; a card with a cost pays `options[0]` for it.
- **The recording rule** (PLAN §4.2): a deliberate change to how a game plays or to what the server sends is recorded to a scratch file, every difference is checked and named with its cause, and no recording is committed.

## Recordings

`tests/server/test_client_state_snapshots.py` compares the Yu-Gi-Oh! client state at every decision point of one seeded game against the bot (Yugi's deck on both seats) with `tests/fixtures/client_state/yugioh.json.gz`. Yugi's deck holds cards this unit changes (step 0.2 says which). After each step, record with `python3 -m tests.server.snapshot_recorder yugioh --out <scratch>/hd/w6/YGO-14/yugioh.<step>.json`, compare with the step before, every snapshot and path, and name each difference with its cause and step. Where a step changes the rest of the game, find its share by putting back only that step's lines in a scratch copy. Do not commit a recording. List `test_client_state_matches_recording[yugioh]` as changed on purpose if it changed.

## Rules every wave-6 unit follows

- **Base.** `910384974` (`hd-bots`, wave 5 merged with its closing and its landing). Work in your own git worktree. In a sparse checkout, include `src tests frontend/src scripts docs data prompts .claude` (`tests/test_beyond_kamigawa_depth.py` imports a module from `scripts/`).
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. Use `git checkout -- <files>` only to restore files after a base run. Never work in the coordinator's checkout (`hd-bots`): two servers run from it.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. The 64- and 256-game censuses are the only games you run besides the tests; start no ladder, no tournament and no long-lived process. A live session in a test is closed in the test (`session_manager.remove_session`). Never stop a process by pattern.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs. `PYTHONPATH=<another checkout>` does not run the base, because `pytest.ini`'s `pythonpath = .` imports your worktree's code.
- **Deleting a name.** First grep for it in the HEAD tree: `git grep -n "<name>" HEAD -- .claude .codex scripts prompts src frontend/src tests ARCHITECTURE.md README.md`. A hit in a file you do not own stops that deletion; report it.
- **suite_diff on one machine.** The run's prompt names the wave's base files (at the time of writing `<scratch>/hd/base6/base.xml` and `base_direct.txt`, made at `910384974` on the Linux suite box; pytest's last line `249 failed, 19894 passed, 223 skipped, 156 xfailed`). Make your head's files the same way, after your last commit: `SUITE_TOOLS=<scratch>/hd/base6 <scratch>/hd/remote_suite.sh <your worktree> <scratch>/hd/w6/YGO-14 after`, then `python3 scripts/safety/suite_diff.py` on the two. Compare a Linux run only with a Linux run. Rerun each differing id twice at the base and twice at your head; one that changes between runs of one commit is flaky, is listed and does not count. A full `ci_quick.sh` run is not a proof while the base fails (§4.2). Write no host name into the repository.
- **The repository is public.** Commit no key, no token and no absolute path from this machine (`tests/test_doc_paths.py` fails on one under `docs/draft-door`; write `<scratch>/...`). Scratch files, XML, JSON runs and recordings go in your scratch folder, never `/tmp` and never the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- The files changed, with lines added and removed.
- Each proof: the command and the last lines of its output, with the base run beside the head run for every regression test.
- Step 0's probe lines and census, filled in again at your head.
- As built: `YgoActivation` and each card's `ygo_activation` (its `options` and every reason `refusal` can return); each new or changed `YgoTarget` with its `what` and word count; how each Equip link, each control change and each End Phase return is kept, and why it survives a fork.
- Step 5.2's table, base beside head; each AI-dead card with its count.
- Every test id added, deleted, rewritten or changed in outcome, with the reason and, for a test you do not own, its new expectation.
- Every recording difference, with its cause and its step.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each. Include, for YGO-7: at this head the engine still spends a monster's once-per-turn mark and accepts the activation when its cost cannot be paid, until it calls `ygo_activation.refusal`; for YGO-9: Tribe-Infecting Virus's Type and Armed Dragon LV5's target stay the card's pick; for YGO-6: any helper this unit wrote in a card file that belongs in `yugioh_helpers.py`.
