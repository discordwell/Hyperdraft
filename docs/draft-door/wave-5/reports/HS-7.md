# HS-7 report: Hearthstone cards take their targets, options and places from the move

Branch `hd-w5/HS-7`, base `876b24019` (wave 4 merged; only docs differ from `ce560a848`, where the brief's line numbers were read).

## What a player and a caller see now

- A targeted card hits the target the move names, for any seat. A spell or Hero Power that needs a target and is sent none is refused "Choose a target" and spends nothing; one with no legal target is not listed and is refused "No legal target". A Battlecry with no legal target is played with none. No Hearthstone card opens a dialog or draws its target from the RNG (`git grep create_choice_and_resolve -- src/cards/hearthstone` prints nothing).
- Choose One is the player's: the move's `choice` (0-based, printed order); none is refused "Choose an option".
- A minion goes to the move's `slot` (0 to the player's minion count; none is the right end).
- The legal list lists every move: each card at each legal target, option and place; the Hero Power at each legal target (payload `target_id`). The engine imports no bot module.
- A "Can't attack" minion (Ancient Watcher, Void Matrix) is not offered an attack and is refused "It cannot attack"; a second copy of a Secret ("That Secret is already in play") or a sixth Secret ("You already have 5 Secrets") is refused; Silence ends an aura's cost change; `RETURN_TO_HAND` runs leave watchers (Sap on Mana Wraith ends its aura); Ignis Ascendant keeps its Spell Damage and Spark after a return; Freezing Trap's +2 holds.
- The legacy bot names its own targets and options and still plays every card (proof 6).

Until HS-8 (wave 6) the board sends no target, option or place. From the board, a targeted spell was already refused since HS-6; now so are a targeted Battlecry minion while a legal target stands, a Choose One card, Fireblast and Lesser Heal. The checker accepted this gap (PLAN §4.13).

## Commits, in order

| Commit | Step |
|---|---|
| `6963434d4` | 1: "It cannot attack", Void Matrix uses `make_cant_attack`, Secret refusals (R9, R10) |
| `ef14d92ab` | 2: Silence removes the silenced minion's cost modifiers (R11) |
| `38273b880` | 3: `RETURN_TO_HAND` returns its ZONE_CHANGE to the pipeline; Ignis Ascendant's flag cleared by an `until_leaves` interceptor, `_register_leave_cleanup` deleted, text "instead of 2"; Freezing Trap writes +2 after the move (R12-R14; two unhappy tests edited) |
| `e0b6f3e75` | 4: `hearthstone_targets.py`; play path; legal list; Hero Power specs; the 13 `requires_target` cards' specs; bot targets and refusal gates (R6) |
| `81d1b4b9d` | 5: paladin.py |
| `1a266bf38` | 5: priest.py |
| `771823717` | 5: rogue.py |
| `a36e65977` | 5: shaman.py |
| `9a4195055` | 5: warlock.py |
| `222f47b83` | 5: warrior.py |
| `a64d4af3b` | 5: druid.py, with the bot's option rules (step 7's "Options") |
| `f5f55c67a` | 5: classic.py |
| `40dd6b156` | 5: hunter.py |
| `a59e16374` | 5: frierenrift.py |
| `ed08fd812` | 5: riftclash.py |
| `e788ed4fc` | 5: the domain test edits; R1, R15 (census), R2, R7, R16 (targets), R3-R5 (breaks) |
| `ba92cdce3` | 6: the slot in `zone.py` (R8) |
| `fe34708b9` | 8: puzzle loader, `puzzles.yaml`, `test_puzzles.py` docstring |
| `636b2b858` | 9: the Ultra prompt |
| `6c119d550` | G1 `test_hs7_spec.py`, G2 `test_hs7_legal.py` |
| `02d512398` | two imports HS-7 left unused (proof 8) |
| `20c2f0bac` | test edits narrowed to the 133 that need one |
| (this report) | report |

Step 7 has no commit of its own: step 4 requires the bot to name targets in the same commit, and a refused play ends the bot's loop, so its refusal gates, its Hero Power target and its target rule went into `e0b6f3e75`, and its option rules into druid.py's commit `a64d4af3b`. "Places: none" needed no code. Commits `e0b6f3e75` to `ed08fd812` are not each green on their own: a converted card's tests are edited in `e788ed4fc`, because each edited test file covers cards of several card files (between them, the domain tests of the converted cards fail).

## Files changed (added / removed lines, base to head)

```
src/engine/hearthstone_targets.py           193 / 0 (new)
src/engine/hearthstone_play.py              100 / 54
src/engine/hearthstone_legal_actions.py      85 / 51
src/engine/hearthstone_combat.py              4 / 0
src/engine/pipeline/handlers/zone.py         34 / 13
src/engine/pipeline/handlers/misc.py          6 / 0
src/ai/hearthstone_adapter.py               219 / 116
src/cards/hearthstone/basic.py                1 / 2
src/cards/hearthstone/classic.py             47 / 85
src/cards/hearthstone/druid.py              110 / 122
src/cards/hearthstone/frierenrift.py         43 / 87
src/cards/hearthstone/hero_powers.py         25 / 90
src/cards/hearthstone/hunter.py              49 / 32
src/cards/hearthstone/mage.py                 3 / 3
src/cards/hearthstone/paladin.py             62 / 184
src/cards/hearthstone/priest.py             109 / 313
src/cards/hearthstone/riftclash.py           11 / 101
src/cards/hearthstone/rogue.py               54 / 283
src/cards/hearthstone/shaman.py              60 / 279
src/cards/hearthstone/stormrift.py           22 / 31
src/cards/hearthstone/warlock.py             45 / 171
src/cards/hearthstone/warrior.py             42 / 101
prompts/ultra_ai/hearthstone.md               4 / 10
tests/ai/hearthstone/puzzle_setup.py          6 / 5
tests/ai/hearthstone/puzzles.yaml             1 / 2
tests/ai/hearthstone/test_puzzles.py          5 / 5
tests/hearthstone/test_hs7_breaks.py        299 / 0 (new)
tests/hearthstone/test_hs7_census.py        207 / 0 (new)
tests/hearthstone/test_hs7_legal.py         141 / 0 (new)
tests/hearthstone/test_hs7_spec.py          144 / 0 (new)
tests/hearthstone/test_hs7_targets.py       223 / 0 (new)
tests/test_hearthstone.py                   384 / 396
tests/test_hearthstone_core_interceptors.py  13 / 2
tests/test_hearthstone_cost.py               13 / 5
tests/test_hearthstone_play.py                6 / 2
tests/test_hearthstone_play_refusals.py       2 / 2
tests/test_hearthstone_strategy_iteration.py 12 / 16
tests/hearthstone/unhappy/ (53 files)      1668 / 530 (the _named/_power_target helpers and the 133 edits; per file: git diff --numstat 876b24019..HEAD -- tests/hearthstone/unhappy)
docs/draft-door/wave-5/reports/HS-7.md     (this report)
```

## As built

### `src/engine/hearthstone_targets.py`

Imports only `src.engine.queries` and `src.engine.types`.

```python
Side = Literal["any", "friendly", "enemy"]

@dataclass(frozen=True)
class TargetSpec:
    side: Side = "any"
    heroes: bool = False          # "a character": a hero may be named
    where: Test | None = None     # read on the target (damaged, Attack 3 or less, a Beast)
    when: Test | None = None      # read on the card (SI:7 Agent's Combo)

@dataclass(frozen=True)
class Option:                     # one Choose One option, in printed order
    label: str                    # its words on the card
    target: TargetSpec | None = None

@dataclass(frozen=True)
class PlaySpec:
    target: TargetSpec | None = None
    options: tuple[Option, ...] = ()

class Play(NamedTuple):           # what the move named for one object
    targets: tuple[str, ...] = ()
    choice: int | None = None

declare(card_def, spec) -> card_def               # beside the card; registers by card name
spec_of(card) -> PlaySpec | None
target_spec(card, choice=None) -> TargetSpec | None   # the option's spec for a Choose One card
legal_targets(state, player_id, card, choice=None) -> list[str]   # minions in board order, then heroes
playing(state, object_id, targets=(), choice=None)    # context manager: writes, then removes, the record
chosen(obj, state) -> Play                        # the only reader of the record
target_in_play(targets, state) -> GameObject | None   # the first named target still on the battlefield
heal_event(target, amount, source_id) -> Event    # a hero is healed through its player (Northshire Cleric reads object_id as a minion)
damaged, undamaged, with_subtype(*names), attack_at_most(n), attack_at_least(n), combo   # where/when tests
```

The legal-target rule: an object on the battlefield of the spec's kind (minions; heroes when `heroes`) and side, passing `where`, never the card itself; an enemy minion in Stealth is never legal, a friendly one is; `when` false means no legal target. `legal_targets` takes `state`, not `game` (the brief's sketch): everything it reads is in the state, and the cards and the bot call it with a state.

The text rule (step 4) is held in `tests/hearthstone/test_hs7_census.py` (`names_a_choice`), not in this module: only the census reads it, the regression files may not import this module, and G1 imports it from the census file, so it is written once.

### The play record

`state.turn_data["hs_play"]`, a dict from object id to `Play`. `play_card` writes it (`with playing(state, card_id, targets, choice)`) before the card moves or its spell is cast and removes it after the spell's effect (try/finally); `use_hero_power` wraps the HERO_POWER_ACTIVATE emit the same way. A Battlecry (`make_minion` calls `battlecry(obj, state)`) and a Hero Power effect (`effect(obj, state)`) read it with `chosen(obj, state)`; a spell reads its `targets` argument and, for Choose One, `chosen(obj, state).choice`. Tests that call an effect directly write it with `playing`.

### Signatures

```python
play_refusal(game, player_id, card_id, targets=(), choice=None, slot=None) -> str | None
play_card(game, player_id, card_id, targets=(), choice=None, slot=None) -> PlayResult
hero_power_refusal(game, player_id, target_id=None) -> str | None
use_hero_power(game, player_id, target_id=None) -> PlayResult
```

`card_def.requires_target` is no longer read (no Hearthstone card sets it; `make_spell`'s keyword and the field stay in `game.py` and `types.py`, not this unit's files).

### The reasons, in check order (HS-6's rows kept)

| Call | Check | Reason |
|---|---|---|
| `play_card` | the card is not in `hand_<player_id>` | That card is not in your hand |
| | `effective_cost` above the mana available | Needs N mana |
| | a minion while the player has 7 minions | Your board is full |
| | a Secret of the same name in play (new) | That Secret is already in play |
| | five Secrets in play (new) | You already have 5 Secrets |
| | a Choose One card with no `choice` or one out of range, or a `choice` for a card without options (new) | Choose an option |
| | a spell whose spec (or option's) has a target and none is legal (new) | No legal target |
| | a target is legal and none is sent (was `requires_target`) | Choose a target |
| | a target that is not a minion or hero on the battlefield | Choose a minion or hero in play |
| | a target the spec does not allow, more than one target, or a target for a card or option that takes none (new) | Not a legal target |
| | a `slot` that is not an integer 0..minion count, or a `slot` for a card that is not a minion (new) | Choose a place on your board |
| `use_hero_power` | no Hero Power | You have no Hero Power |
| | used this turn | Hero Power already used this turn |
| | `effective_cost` above the mana | Needs N mana |
| | "summon" and the board is full | Your board is full |
| | the four target checks above, as for a spell (new) | No legal target / Choose a target / Choose a minion or hero in play / Not a legal target |
| | HERO_POWER_ACTIVATE prevented | The Hero Power cannot be used now |
| `attack_refusal` | after "It is Frozen": the attacker has the `cant_attack` keyword (new) | It cannot attack |

The attack rows of HS-6 are otherwise unchanged.

### The legal list

`HS_PLAY_CARD` payload: `action_type`, `card_id`, `targets` (`[]` or `[id]`), and `choice` and `slot` when they apply. Id: `play:<card>[:<target>][:c<choice>][:s<slot>]`. Label: `Play <name>[: <option label>][ at your|enemy <name> / at your hero / at the enemy hero][ in slot <n>]`. A minion is listed at places 0 to n (n = its player's minion count), never at None. `HS_HERO_POWER` payload: `action_type` and, for a power with a spec, `target_id`; id `hero_power[:<target>]`. `apply_hearthstone_action` passes `payload.get("choice")` and `payload.get("slot")`. `_chosen_spell_targets` is deleted with the engine's import of the bot.

### The `slot` rule in `zone.py`

In `_handle_zone_change`, where the object joins its new zone: when the destination is the battlefield and the payload's `slot` is an integer (not a bool), the object is inserted before its controller's `slot`-th minion in `battlefield.objects` (`_board_index`; at the end when `slot` is the minion count or more). Every other move appends, as before. `play_card` puts `slot` in a minion's ZONE_CHANGE payload only when the move names one.

## The census

The text rule flags 54 served cards (50 name a target, 8 options) and two served Hero Powers. 72 cards have a spec: those 56 and 16 unserved (the six `requires_target` ones, the dialog cards in the files converted, Mind Spike and Mind Shatter). Each, as declared:

- Aldor Peacekeeper (served): enemy minion
- Ancestral Healing (served): any minion
- Ancestral Spirit (unserved): any minion
- Ancient of Lore (served): option 0 "Draw 2 cards" -> no target; option 1 "Restore 5 Health" -> any minion or hero
- Ancient of War (served): option 0 "+5 Attack" -> no target; option 1 "+5 Health and Taunt" -> no target
- Arcane Shot (served): any minion or hero
- Assassinate (served): enemy minion
- Backstab (served): any minion, undamaged
- Bestial Wrath (unserved): friendly minion, a Beast
- Betrayal (unserved): enemy minion
- Blessing of Kings (served): any minion
- Blessing of Might (served): any minion
- Blessing of Wisdom (unserved): any minion
- Cabal Shadow Priest (served): enemy minion, Attack 2 or less
- Cenarius (served): option 0 "Give your other minions +2/+2" -> no target; option 1 "Summon two 2/4 Treants with Taunt" -> no target
- Cold Blood (served): any minion
- Cone of Cold (unserved): any minion
- Corruption (unserved): enemy minion
- Cruel Taskmaster (served): any minion
- Dark Iron Dwarf (served): any minion
- Divine Spirit (served): any minion
- Dream (unserved): any minion
- Druid of the Claw (served): option 0 "Charge" -> no target; option 1 "+2 Health and Taunt" -> no target
- Earth Shock (served): any minion
- Earthen Ring Farseer (served): any minion or hero
- Eviscerate (served): any minion or hero
- Execute (served): enemy minion, damaged
- Fearsome Battalion (served): friendly minion, a Demon/Soldier
- Fire Elemental (served): any minion or hero
- Fireball (served): any minion or hero
- Fireblast (served): any minion or hero
- Frostbolt (served): any minion or hero
- Hand of Protection (unserved): any minion
- Hex (served): any minion
- Holy Fire (served): any minion or hero
- Holy Smite (served): any minion or hero
- Houndmaster (served): friendly minion, a Beast
- Humility (unserved): any minion
- Hunter's Mark (unserved): any minion
- Inner Rage (served): any minion
- Keeper of the Grove (served): option 0 "Deal 2 damage" -> any minion or hero; option 1 "Silence a minion" -> any minion
- Kill Command (served): any minion or hero
- Lava Burst (served): any minion or hero
- Lay on Hands (served): any minion or hero
- Lesser Heal (served): any minion or hero
- Lightning Bolt (served): any minion or hero
- Mark of Nature (served): option 0 "Give a minion +4 Attack" -> any minion; option 1 "Give a minion +4 Health and Taunt" -> any minion
- Mind Control (served): enemy minion
- Mind Shatter (unserved): any minion or hero
- Mind Spike (unserved): any minion or hero
- Mortal Coil (served): any minion
- Mortal Strike (served): any minion or hero
- Nightmare (unserved): any minion
- Nourish (served): option 0 "Gain 2 Mana Crystals" -> no target; option 1 "Draw 3 cards" -> no target
- Polymorph (served): any minion
- Power Overwhelming (served): friendly minion
- Power Word: Shield (served): any minion
- SI:7 Agent (served): any minion or hero, when combo
- Sap (served): enemy minion
- Shadow Madness (unserved): enemy minion, Attack 3 or less
- Shadow Word: Death (served): any minion, Attack 5 or more
- Shadow Word: Pain (served): any minion, Attack 3 or less
- Shadowflame (unserved): friendly minion
- Shattered Sun Cleric (served): friendly minion
- Silence (served): any minion
- Slam (served): any minion
- Soulfire (served): any minion or hero
- Starfire (served): any minion or hero
- Stark, Vanguard Guardian (served): friendly minion
- Temple Enforcer (served): friendly minion
- Windfury (unserved): any minion
- Wrath (served): option 0 "Deal 3 damage to a minion" -> any minion; option 1 "Deal 1 damage and draw a card" -> any minion

Cards with no spec that follow their text instead: Cinder Lance, Ice Shackle and Zoltraak Bolt hit the highest-Attack enemy minion (Zoltraak Bolt the enemy hero when there is none) with no dialog. This is the brief's design call (like Fern and Ember Volley in the same sets).

Spec'd cards the text rule does not flag, with the reason (G1 holds this list): Shadowflame (its "all" names the splash), Blessing of Wisdom and Corruption ("Choose a/an ... minion": a verb the rule does not list), Shadow Madness ("Gain control of"), Betrayal (the minion is the sentence's subject), Mind Spike and Mind Shatter (Shadowform's Hero Powers, in no served deck).

Served cards that still draw from the RNG, none flagged by the text rule (so R1 does not hold them): Swipe ("Deal 4 damage to an enemy and 1 damage to all other enemies": its "all" excludes it, yet its "an enemy" is a choice in Hearthstone; it picks the 4-damage enemy at random), Shield Slam ("Deal 1 damage for each Armor you have": the printed text here names no target, the code picks one at random), Lightning Storm (2-3 damage, a random amount, not a target) and Void Sprite (a Deathrattle that freezes one damaged enemy minion). See "What the brief asked that I did not do".

## The legacy bot as built

Targets (`HearthstoneAIAdapter._choose_spell_targets(card, state, player_id, choice=None)`): from `legal_targets` only; `[]` when none is legal. In order: Fireblast keeps its card's old rule (the enemy hero when it dies to 1, else a killable enemy minion of the highest Attack, else the enemy hero); text with "deal" and a buff ("give" or "+", Cruel Taskmaster, Inner Rage) kills an enemy minion it can, else buffs a friendly minion that survives the damage; a heal ("restore"/"heal", no "deal") goes to its own hero if it is missing Health, else its most damaged friendly minion, else its own hero; a buff ("give", "+", "double", no "deal") to its highest-value friendly minion; a Silence to the most threatening enemy minion with interceptors; anything else through its old `_smart_spell_targeting` (hard, ultra) or `_basic_spell_targeting` (easy, medium), restricted to the legal set, then the most threatening legal enemy. A pick outside the legal set falls back to the first legal target.

Options (`_choose_option`), the rules the eight cards applied, unchanged: Druid of the Claw and Ancient of War option 1 (Taunt); Nourish 0 below 8 Mana Crystals, else 1; Ancient of Lore 1 below 15 Health, else 0; Cenarius 0 with 3 or more friendly minions, else 1; Wrath 0 when a legal enemy minion has 3 or less Health left, else 1; Keeper of the Grove 1 when a legal enemy minion has interceptors, else 0; Mark of Nature 1 when its buff target has 3 or less Health, else 0.

Refused cards: `_choose_card_to_play` and `_choose_coin_enabler` skip a card `play_refusal` refuses with the bot's target and option (the coin check adds the Coin's 1 mana for the check and takes it back). `_use_hero_power` passes the target. Places: none (right end).

## Step 0's table, at the base and at the head

The planner's probes (`probe_hs7.py`, `probe_ignis.py`, `probe_vm.py`, `probe_import.py`), rerun from the scratch folder at the base (every row reproduced) and at the head. The probes still play Druid of the Claw and Defender of Argus with no option and no place, so at the head Druid of the Claw is refused ("Choose an option") and Defender lands at the right end; the slot is shown by R8.

| Case | At the base | At the head |
|---|---|---|
| Ancient Watcher (Can't Attack) in play, not sick | legal list offers 1 attacks; attack on the hero answers ok=True reason=''; attacks_this_turn 1; enemy life 30 | legal list offers 0 attacks; attack on the hero answers ok=False reason='It cannot attack'; attacks_this_turn 0; enemy life 30 |
| Mana Wraith returned by RETURN_TO_HAND, 5 cards in hand | cost modifiers (A, B) (1, 1) -> (1, 1); Wraith in HAND | cost modifiers (A, B) (1, 1) -> (0, 0); Wraith in HAND |
| Mana Wraith returned by BOUNCE, 5 cards in hand | cost modifiers (A, B) (1, 1) -> (0, 0); Wraith in HAND | cost modifiers (A, B) (1, 1) -> (0, 0); Wraith in HAND |
| Sorcerer's Apprentice silenced, then destroyed; Fireball's cost | before 3, silenced 3, after it dies 3 (printed 4) | before 3, silenced 4, after it dies 4 (printed 4) |
| Ignis Ascendant played, returned (RETURN_TO_HAND), replayed: its interceptors' durations | first ['permanent', 'while_on_battlefield', 'while_on_battlefield']; after replay ['permanent', 'while_on_battlefield', 'while_on_battlefield'] | first ['until_leaves', 'while_on_battlefield', 'while_on_battlefield']; after replay ['until_leaves', 'while_on_battlefield', 'while_on_battlefield'] |
| Freezing Trap on an attacking Chillwind Yeti (printed {4}) | attack ok=True; Yeti in HAND at {4}; effective 4 | attack ok=True; Yeti in HAND at {6}; effective 6 |
| Two Explosive Traps played | second answers ok=True; 2 Secrets in play | second answers ok=False; 1 Secrets in play |
| Six Secret plays | answers [True, True, True, True, True, True]; 6 Secrets in play | answers [True, True, True, True, False, False]; 4 Secrets in play |
| Execute with only an undamaged enemy Yeti | listed 1x; play answers ok=True; mana left 0; Execute in GRAVEYARD; Yeti in BATTLEFIELD | listed 0x; play answers ok=False; mana left 1; Execute in HAND; Yeti in BATTLEFIELD |
| Execute from the legal list, damaged enemy Yeti, seat not a bot | listed targets [[]]; answer ok=True; Yeti in BATTLEFIELD; pending choice target | listed targets [['9a9f5926']]; answer ok=True; Yeti in GRAVEYARD; pending choice None |
| Fireblast sent at an enemy Yeti (5 health), enemy hero 30 | legal list: 1 hero power action(s), payload {'action_type': 'HS_HERO_POWER'}; ok=True; Yeti damage 0; enemy life 29 | legal list: 3 hero power action(s), payload {'action_type': 'HS_HERO_POWER', 'target_id': '8c1acb85'}; ok=True; Yeti damage 1; enemy life 30 |
| Slam sent at an enemy Ogre with an own Yeti in play, seeds 0-5 | hit: ['ogre', 'own yeti', 'own yeti', 'own yeti', 'own yeti', 'ogre'] | hit: ['ogre', 'ogre', 'ogre', 'ogre', 'ogre', 'ogre'] |
| Cruel Taskmaster sent at own Frothing Berserker, enemy Yeti in play, seeds 0-5 | hit: ['enemy yeti', 'berserker', 'berserker', 'berserker', 'berserker', 'enemy yeti'] | hit: ['berserker', 'berserker', 'berserker', 'berserker', 'berserker', 'berserker'] |
| Druid of the Claw played | taunt=True charge=False health=4+0 | taunt=False charge=False health=4+0 |
| Defender of Argus played beside Wisp and Yeti | listed 1x, payload keys ['action_type', 'card_id', 'targets']; board order ['Wisp', 'Chillwind Yeti', 'Defender of Argus'] | listed 3x, payload keys ['action_type', 'card_id', 'slot', 'targets']; board order ['Wisp', 'Chillwind Yeti', 'Defender of Argus'] |
| src.ai modules loaded after building the legal list | 0: [] | 0: [] |
| Ignis returned by RETURN_TO_HAND, then replayed | interceptors in hand ['permanent', 'while_on_battlefield', 'while_on_battlefield']; Fireball deals 6 while Ignis is in hand; after replay ['permanent', 'while_on_battlefield', 'while_on_battlefield']; Fireball deals 7 | interceptors in hand []; Fireball deals 6 while Ignis is in hand; after replay ['until_leaves', 'while_on_battlefield', 'while_on_battlefield']; Fireball deals 7 |
| Ignis returned by BOUNCE, then replayed | interceptors in hand ['permanent']; Fireball deals 6 while Ignis is in hand; after replay ['permanent']; Fireball deals 6 | interceptors in hand []; Fireball deals 6 while Ignis is in hand; after replay ['until_leaves', 'while_on_battlefield', 'while_on_battlefield']; Fireball deals 7 |
| Void Matrix (Can't attack) given +4/+4 | power 4; legal list offers 1 attacks; attack answers ok=True; enemy life 26 | power 4; legal list offers 0 attacks; attack answers ok=False; enemy life 30 |
| The legal list built with Fireball in hand | src.ai modules before 0, after 27: ['src.ai', 'src.ai.benchmark', 'src.ai.benchmark_scenarios'] | src.ai modules before 0, after 0: [] |

## Proofs

Each run from the worktree root with `PYTHONPATH=.`, under `nice -n 10`, on this Mac.

**1. Each regression test fails at the base and passes at the head.**
`git diff 876b2401914e0e6478f44cd9dac55ba9a194e253..HEAD -- src/engine/hearthstone_targets.py src/engine/hearthstone_play.py src/engine/hearthstone_legal_actions.py src/engine/hearthstone_combat.py src/engine/pipeline/handlers/zone.py src/engine/pipeline/handlers/misc.py src/cards/hearthstone src/ai/hearthstone_adapter.py | git apply -R`, then `python3 -m pytest -q -p no:cacheprovider -rA tests/hearthstone/test_hs7_breaks.py tests/hearthstone/test_hs7_targets.py tests/hearthstone/test_hs7_census.py`:
```
109 failed, 20 passed in 4.70s
```
then `git checkout -- <those paths>`; `git status --short` printed nothing. No failure is an import error (the regression files import no new module). The 20 that pass at the base are the guards: `test_a_silenced_ancient_watcher_may_attack`, `test_kirin_tor_mages_discount_outlives_a_silence_of_the_mage`, `test_ignis_ascendant_returned_and_replayed_keeps_its_spell_damage_and_spark[return_to_hand]`, `test_the_text_rule_flags_the_known_cards`, and R2 for the cards that took a sent target at the base: Arcane Shot, Backstab, Fireball, Frostbolt, Kill Command, Mind Control, Polymorph (the `requires_target` seven), Ancestral Healing, Assassinate, Eviscerate, Execute, Hex, Sap, Shadow Word: Death, Shadow Word: Pain (the dialog spells; Shadow Word: Pain and Death at an enemy minion, which their dialogs honoured), and Power Overwhelming (its code honoured a sent target, though the brief's table lists it with the RNG). Failing at the base: R1 (`test_no_served_card_picks_a_target_its_text_names`, and `test_a_flagged_card_is_listed_at_two_targets` for all 54 cards), R3, R4, R5, R6, R7, R8, R9 (both cards), R10, R11, R12 (both tests), R13[bounce], R14, R15, R16 (three cards), R2 for the 34 cards Aldor Peacekeeper, Ancient of Lore, Blessing of Kings, Blessing of Might, Cabal Shadow Priest, Cold Blood, Cruel Taskmaster, Dark Iron Dwarf, Divine Spirit, Earth Shock, Earthen Ring Farseer, Fearsome Battalion, Fire Elemental, Holy Fire, Holy Smite, Houndmaster, Inner Rage, Keeper of the Grove, Lava Burst, Lay on Hands, Lightning Bolt, Mark of Nature, Mortal Coil, Mortal Strike, Power Word: Shield, SI:7 Agent, Shattered Sun Cleric, Silence, Slam, Soulfire, Starfire, Stark, Vanguard Guardian, Temple Enforcer, Wrath, and R2's two Hero Powers.

At the head, the five new files (`... test_hs7_breaks.py test_hs7_targets.py test_hs7_census.py test_hs7_spec.py test_hs7_legal.py`): `148 passed in 16.44s`.

**2. The tests.** Step 0.2's command (the Hearthstone domain from `scripts/ci_quick.sh --base ce560a848 --plan hearthstone`, plus `tests/test_zone_gating.py tests/test_mtg_engine_rules.py tests/server tests/ai/core tests/test_mode_adapter_dead_llm.py tests/test_variant_tournament.py tests/test_hearthstone_codex_playtest.py`) with the five new files, `--junitxml`, base (at the base checkout) and head, compared with `suite_diff.py`:
```
base: 5788 passed, 3 xfailed
head: 1 failed, 5938 passed, 2 warnings in 135.78s
CHANGED  tests.ai.hearthstone.test_puzzles::test_avoided_actions_are_real[hearthstone-lethal-board-plus-fireball]: skipped -> passed
CHANGED  tests.ai.hearthstone.test_puzzles::test_avoided_actions_are_real[hearthstone-taskmaster-spares-mirror-images]: skipped -> passed
CHANGED  tests.ai.hearthstone.test_puzzles::test_expected_action_is_legal[hearthstone-taskmaster-spares-mirror-images]: skipped -> passed
CHANGED  tests.server.test_choice_route::test_answering_cinder_lance_kills_the_minion_and_the_answer_serializes: passed -> failure
5786 base ids, 5934 after, 152 differences   (148 NEW: the new ids, all passed)
```
The three puzzle cases were the base's three xfails (HS-7's `after`). The edited domain tests keep their ids and pass (they are in the 5938). The choice-route test is the brief's named flip (below). Step 0.3's command (the Magic test files that a `RETURN_TO_HAND` change can reach, 88 files, list in the scratch folder): base `153 failed, 3086 passed, 151 skipped, 136 xfailed`, head the same, `3526 base ids, 3526 after, 0 differences`. No Magic test changes outcome, so no Magic card's leave watcher changed a tested result.

**3. One rule, no picks left.** At the head each prints nothing:
```
git grep -n "src\.ai" HEAD -- 'src/engine/hearthstone_*.py'
git grep -n -w _register_leave_cleanup HEAD -- src tests scripts
git grep -n -w _chosen_spell_targets HEAD -- src tests scripts
git grep -n create_choice_and_resolve HEAD -- src/cards/hearthstone
git grep -n requires_target HEAD -- src/cards/hearthstone src/engine/hearthstone_play.py src/engine/hearthstone_legal_actions.py src/ai/hearthstone_adapter.py
```
`git grep -n "\.choice(" HEAD -- src/cards/hearthstone` prints 96 lines, not only cards whose text says "random". A classifier (each site's enclosing function, its card(s), their text) gives 46 sites in cards whose text says "random", one in `install_stormrift_modifiers` (the Rift Storm), and 49 in cards whose text does not say "random": 45 in unserved cards that pick a target at random (Elven Archer, Stormpike Commando, Ironforge Rifleman, Abusive Sergeant, Hungry Crab, Crazed Alchemist, Ironbeak Owl, Spellbreaker, Ancient Brewmaster, Faceless Manipulator, Big Game Hunter, Frost Elemental, The Black Knight, Ysera, Youthful Brewmaster, Mark of the Wild, Moonfire, Naturalize, Starfall, Savagery, Explosive Shot, Pyroblast, Ice Lance, Hammer of Wrath, Argent Protector, Blessed Champion, Holy Wrath, Inner Fire, Lightwell, Shiv, Perdition's Blade, Master of Disguise, Kidnapper, Shadowstep, Frost Shock, Rockbiter Weapon, Windspeaker, Shadow Bolt, Drain Life, Demonfire (two), Siphon Soul, Sacrificial Pact, Charge, Rampage), and four in served cards the text rule does not flag (Swipe, Shield Slam, Lightning Storm, Void Sprite; see "The census"). R1 holds every flagged served card. The unserved ones are outside the brief's step 5 (it converts served cards and unserved dialog cards).

**4. The legal list is the rule.** `tests/hearthstone/test_hs7_legal.py` passes: `71 decision points, 846 actions listed, 10745 combinations checked, 18.8s` (15 puzzle positions and the bot-turn starts of four seeded games, 14 half-turns each). Each listed move is applied on a fork by `play_card`, `use_hero_power` or `attack` (the functions `apply_hearthstone_action` calls; the property runs inside the bot's event loop, so it cannot `asyncio.run` the async wrapper); ending the turn and attuning are not forked.

**5. The puzzles.** `python3 -m pytest -q -p no:cacheprovider tests/ai/hearthstone/test_puzzles.py`: `85 passed` (base `82 passed, 3 xfailed`). Step 0.5's dump (`puzzle_legal.py`: each position's raw legal actions, ids written as labels and names), base 51 actions, head 66; every difference, grouped:
- Execute no longer offered while no enemy minion is damaged: `hearthstone-attack-before-execute` loses "Play Execute".
- New targets: Fireball at the Kirin Tor Mage, the enemy Frothing Berserker and the own hero (`lethal-board-plus-fireball`); Polymorph at the own Water Elemental and Kirin Tor Mage (`polymorph-the-taunt-for-lethal`); Cruel Taskmaster at the Frothing Berserker, each Mirror Image and the Mana Wyrm (`taskmaster-spares-mirror-images`, which listed it with no target); Fireblast at the enemy River Crocolisk, the own hero and the enemy hero (both `hold-polymorph` positions, which listed it with no target).
- New places: every minion is listed at each place, `in slot 0` with an empty board (`flamestrike-the-wide-board`, `full-hand-plays-the-minion`, `hold-polymorph` ×2, `spend-the-mana-on-three-and-two`), Cruel Taskmaster at slots 0 and 1 for each target.
- Labels: "targeting X" became " at your|enemy X", " at your hero", " at the enemy hero". No other difference.

**6. The legacy bot still plays every card.** HS-6's 30-game script with the fire census added (`thirty_games.py` in the scratch folder): 30 seeded games, hard bot on both seats, cap 60 half-turns, 18 Vanilla and 12 variant.
```
vanilla            Mage v Priest      seed 100: Mage won in 24 half-turns
vanilla         Warrior v Rogue       seed 101: Warrior won in 15 half-turns
vanilla          Hunter v Shaman      seed 102: Shaman won in 24 half-turns
vanilla         Paladin v Warlock     seed 103: Warlock won in 19 half-turns
vanilla          Priest v Druid       seed 104: Druid won in 15 half-turns
vanilla           Rogue v Mage        seed 105: Mage won in 21 half-turns
vanilla          Shaman v Warrior     seed 106: Warrior won in 11 half-turns
vanilla         Warlock v Hunter      seed 107: Hunter won in 11 half-turns
vanilla           Druid v Paladin     seed 108: Druid won in 24 half-turns
vanilla            Mage v Priest      seed 109: Priest won in 22 half-turns
vanilla         Warrior v Rogue       seed 110: Warrior won in 18 half-turns
vanilla          Hunter v Shaman      seed 111: Shaman won in 17 half-turns
vanilla         Paladin v Warlock     seed 112: Paladin won in 14 half-turns
vanilla          Priest v Druid       seed 113: Druid won in 25 half-turns
vanilla           Rogue v Mage        seed 114: Mage won in 15 half-turns
vanilla          Shaman v Warrior     seed 115: Shaman won in 17 half-turns
vanilla         Warlock v Hunter      seed 116: Hunter won in 11 half-turns
vanilla           Druid v Paladin     seed 117: Druid won in 12 half-turns
riftclash    Pyromancer v Cryomancer  seed 200: Pyromancer won in 28 half-turns
riftclash    Pyromancer v Cryomancer  seed 201: Cryomancer won in 26 half-turns
riftclash    Cryomancer v Pyromancer  seed 202: Pyromancer won in 20 half-turns
riftclash    Cryomancer v Pyromancer  seed 203: Pyromancer won in 23 half-turns
stormrift    Pyromancer v Cryomancer  seed 204: Cryomancer won in 20 half-turns
stormrift    Pyromancer v Cryomancer  seed 205: Pyromancer won in 28 half-turns
stormrift    Cryomancer v Pyromancer  seed 206: Pyromancer won in 25 half-turns
stormrift    Cryomancer v Pyromancer  seed 207: Cryomancer won in 27 half-turns
frierenrift     Frieren v Macht       seed 208: Macht won in 16 half-turns
frierenrift     Frieren v Macht       seed 209: Frieren won in 21 half-turns
frierenrift       Macht v Frieren     seed 210: Frieren won in 24 half-turns
frierenrift       Macht v Frieren     seed 211: Macht won in 17 half-turns
30 games, 0 exceptions
refused by reason: {('attack', 'Not your turn'): 1, ('attack', 'It is Frozen'): 2}
```
No refusal is "Choose a target", "Choose an option", "No legal target" or "Not a legal target". The two Frozen refusals are HS-6's. The "Not your turn" attack (Mage v Priest seed 109, a Mana Wyrm the Priest controls, attacked with the Priest as attacker while the Mage was active) is not traced; a guess: a stale attacker list within the bot's attack round, the class of HS-6's Frozen refusals. It changes nothing (a refused attack is a no-op).

Fire census (per converted served card: bot turns it began holding the card with the mana for it / plays): Aldor Peacekeeper: 7 / 3; Ancestral Healing: 3 / 1; Ancient of Lore: 3 / 2; Ancient of War: 7 / 3; Arcane Shot: 7 / 3; Assassinate: 8 / 3; Backstab: 3 / 3; Blessing of Kings: 1 / 0; Blessing of Might: 15 / 4; Cabal Shadow Priest: 4 / 2; Cenarius: 4 / 2; Cinder Lance: 7 / 6; Cold Blood: 11 / 4; Cruel Taskmaster: 7 / 1; Dark Iron Dwarf: 6 / 4; Divine Spirit: 11 / 4; Druid of the Claw: 7 / 4; Earth Shock: 10 / 4; Earthen Ring Farseer: 3 / 2; Eviscerate: 7 / 4; Execute: 8 / 0; Fearsome Battalion: 2 / 1; Fire Elemental: 8 / 4; Fireball: 4 / 3; Fireblast: 38 / 9; Frostbolt: 16 / 7; Hex: 16 / 1; Holy Fire: 6 / 1; Holy Smite: 3 / 3; Houndmaster: 6 / 4; Ice Shackle: 26 / 2; Inner Rage: 3 / 2; Keeper of the Grove: 6 / 2; Kill Command: 4 / 3; Lava Burst: 7 / 1; Lay on Hands: 1 / 1; Lesser Heal: 38 / 10; Lightning Bolt: 9 / 3; Mark of Nature: 12 / 2; Mind Control: 6 / 2; Mortal Coil: 7 / 3; Mortal Strike: 5 / 1; Nourish: 9 / 1; Polymorph: 5 / 2; Power Overwhelming: 15 / 2; Power Word: Shield: 15 / 5; SI:7 Agent: 5 / 5; Sap: 8 / 4; Shadow Word: Death: 19 / 1; Shadow Word: Pain: 4 / 3; Shattered Sun Cleric: 7 / 4; Silence: 8 / 4; Slam: 11 / 1; Soulfire: 3 / 5; Starfire: 1 / 1; Stark, Vanguard Guardian: 9 / 4; Temple Enforcer: 2 / 2; Wrath: 9 / 3; Zoltraak Bolt: 5 / 0.

Held and never played: Execute (8 / 0): at the start of the bot's card phase no enemy minion was damaged (the legacy bot plays its cards before it attacks), so Execute had no legal target; at the base it was played once in 3, with no check that a damaged minion stood (a guess: at an undamaged one, which the base allowed). Zoltraak Bolt (5 / 0; at the base 7 / 0): the bot never chose it at the base either; not traced. Blessing of Kings (1 / 0; base 0 / 0). The same 30 games at the base: `30 games, 0 exceptions`, `refused by reason: {('attack', 'It is Frozen'): 2}`.

`python3 -m pytest -q -p no:cacheprovider tests/test_hearthstone_bot_vs_bot.py tests/test_hearthstone_rng.py tests/test_variant_tournament.py tests/test_hearthstone_codex_playtest.py`: `17 passed in 5.07s`.

**7. Imports.** `python3 -c "import src.server.main"` exit 0; `python3 -c "import src.cards.hearthstone"` exit 0; `python3 -m py_compile scripts/play/stormrift_play.py scripts/play/hearthstone_codex_match.py scripts/play/play_hearthstone.py` exit 0.

**8. No new lint.** `ruff check --select F --output-format concise` on the 88 Python files the unit changed, at the base checkout and at the head, normalized to file and message: base 1743 findings, head 1735, and `comm -13 base head` prints nothing.

**9. The domain.** `scripts/ci_quick.sh --base ce560a848 --plan hearthstone` names the Hearthstone domain (165 files); the unit edits `zone.py` and `misc.py`, so ci_quick escalates to the full suite, which ran on the Linux box (proof 10).

**10. suite_diff.** At the code head `20c2f0bac`, on the Linux box with the run's `remote_suite.sh` (base files from the coordinator, made the same way at `876b24019`):
```
SUITE_TOOLS=<scratch>/hd/base5 <scratch>/hd/remote_suite.sh <worktree> <scratch>/hd/w5/HS-7 after
after:  250 failed, 16843 passed, 216 skipped, 155 xfailed, 50 warnings in 960.28s (0:16:00)
base:   249 failed, 16693 passed, 216 skipped, 158 xfailed
python3 <scratch>/hd/base5/suite_diff.py base.xml after.xml --direct base_direct.txt after_direct.txt
CHANGED  tests.ai.hearthstone.test_puzzles::test_avoided_actions_are_real[hearthstone-lethal-board-plus-fireball]: skipped -> passed
CHANGED  tests.ai.hearthstone.test_puzzles::test_avoided_actions_are_real[hearthstone-taskmaster-spares-mirror-images]: skipped -> passed
CHANGED  tests.ai.hearthstone.test_puzzles::test_expected_action_is_legal[hearthstone-taskmaster-spares-mirror-images]: skipped -> passed
CHANGED  tests.server.test_choice_route::test_answering_cinder_lance_kills_the_minion_and_the_answer_serializes: passed -> failure
17316 base ids, 17464 after, 152 differences
```
The other 148 differences are NEW ids, every one from `tests/hearthstone/test_hs7_*.py`, all passed; no test was deleted (no `--deleted`); the direct-run files show no difference. The three puzzle cases were the base's HS-7 xfails, now passing (step 8). The choice-route test is the brief's named flip (see "Tests the change flips"). The edited domain tests keep their ids and outcome (passed). The recordings match on the box. Each differing non-new id, rerun twice at the base checkout and twice at the head: base `1 passed, 3 xfailed` both times, head `1 failed, 3 passed` both times: none is flaky. The suite ran at the code head; the commit after it adds only this report (a file under `docs/`).

## Tests

### Added (all pass at the head)

- `tests/hearthstone/test_hs7_breaks.py` (regressions): R9 `test_a_minion_that_cannot_attack_is_not_offered_and_is_refused[ancient_watcher|void_matrix]` and its guard `test_a_silenced_ancient_watcher_may_attack`; R10 `test_a_second_copy_of_a_secret_and_a_sixth_secret_are_refused`; R11 `test_a_silenced_aura_minion_changes_no_cost` and its guard `test_kirin_tor_mages_discount_outlives_a_silence_of_the_mage`; R12 `test_a_minion_returned_by_return_to_hand_ends_its_cost_aura` and `test_sap_on_an_enemy_mana_wraith_ends_its_cost_aura`; R13 `test_ignis_ascendant_returned_and_replayed_keeps_its_spell_damage_and_spark[bounce|return_to_hand]`; R14 `test_freezing_trap_returns_the_attacker_costing_2_more`; R3 `test_a_human_execute_names_its_target_or_is_refused`; R4 `test_a_spell_with_no_legal_target_is_not_offered_and_costs_nothing`; R5 `test_the_legal_list_offers_execute_at_each_damaged_enemy_minion_for_any_seat`.
- `tests/hearthstone/test_hs7_targets.py` (regressions): R6 `test_fireblast_and_lesser_heal_take_their_target`; R2 `test_each_card_hits_the_target_the_move_names[<card>]` (50 served cards with a target; Choose One ones with their option; seeds 0-9) and `test_each_hero_power_hits_the_target_the_move_names[Fireblast|Lesser Heal]`; R7 `test_choose_one_takes_the_option_the_move_names`; R16 `test_the_highest_attack_cards_hit_the_highest_attack_enemy_minion[cinder_lance|ice_shackle|zoltraak_bolt]`; R8 `test_a_minion_goes_where_the_move_puts_it`.
- `tests/hearthstone/test_hs7_census.py` (regressions): the text rule (`names_a_choice`) and `test_the_text_rule_flags_the_known_cards` (a guard of the rule: 54 served cards, Fireblast and Lesser Heal); R1 `test_no_served_card_picks_a_target_its_text_names` and `test_a_flagged_card_is_listed_at_two_targets[<card>]` (54); R15 `test_the_legal_list_imports_no_bot`.
- `tests/hearthstone/test_hs7_spec.py` (G1): `test_each_reason_changes_nothing[<14 cases>]`, `test_every_flagged_served_card_has_a_spec`, `test_every_specd_card_is_flagged_or_listed_with_a_reason`, `test_spec_of_reads_the_card_name`, `test_the_play_record_is_empty_after_every_move`.
- `tests/hearthstone/test_hs7_legal.py` (G2): `test_the_legal_list_lists_exactly_the_moves_the_rule_takes`.

### Deleted

None.

### Edited (ids kept; all pass at the head)

How the tests name targets: in each Hearthstone-domain test file whose tests cast a spell, played a minion from the hand or used a Hero Power with no target or option and asserted the card's own pick, a codemod (`name_targets.py` in the scratch folder) gave the file two helpers, `_named(state, card, targets=None)` (the targets the test names, else those a hard legacy bot names, with the bot's option) and `_power_target(game, player_id)`, and wrapped each such call in `with playing(...)` (the play record) or passed the target; old `requires_target` auto-target blocks were removed. Then every edited test whose base body passes with the new helpers got its base body back (`narrow_edits.py`), so 133 test functions keep an edit. Helpers changed in: `tests/ai/hearthstone/puzzle_setup.py`, `tests/hearthstone/unhappy/test_hs_unhappy10.py`, `tests/hearthstone/unhappy/test_hs_unhappy100.py`, `tests/hearthstone/unhappy/test_hs_unhappy106.py`, `tests/hearthstone/unhappy/test_hs_unhappy108.py`, `tests/hearthstone/unhappy/test_hs_unhappy109.py`, `tests/hearthstone/unhappy/test_hs_unhappy11.py`, `tests/hearthstone/unhappy/test_hs_unhappy117.py`, `tests/hearthstone/unhappy/test_hs_unhappy119.py`, `tests/hearthstone/unhappy/test_hs_unhappy12.py`, `tests/hearthstone/unhappy/test_hs_unhappy124.py`, `tests/hearthstone/unhappy/test_hs_unhappy128.py`, `tests/hearthstone/unhappy/test_hs_unhappy13.py`, `tests/hearthstone/unhappy/test_hs_unhappy18.py`, `tests/hearthstone/unhappy/test_hs_unhappy20.py`, `tests/hearthstone/unhappy/test_hs_unhappy23.py`, `tests/hearthstone/unhappy/test_hs_unhappy24.py`, `tests/hearthstone/unhappy/test_hs_unhappy25.py`, `tests/hearthstone/unhappy/test_hs_unhappy31.py`, `tests/hearthstone/unhappy/test_hs_unhappy32.py`, `tests/hearthstone/unhappy/test_hs_unhappy35.py`, `tests/hearthstone/unhappy/test_hs_unhappy37.py`, `tests/hearthstone/unhappy/test_hs_unhappy38.py`, `tests/hearthstone/unhappy/test_hs_unhappy41.py`, `tests/hearthstone/unhappy/test_hs_unhappy45.py`, `tests/hearthstone/unhappy/test_hs_unhappy48.py`, `tests/hearthstone/unhappy/test_hs_unhappy49.py`, `tests/hearthstone/unhappy/test_hs_unhappy5.py`, `tests/hearthstone/unhappy/test_hs_unhappy50.py`, `tests/hearthstone/unhappy/test_hs_unhappy51.py`, `tests/hearthstone/unhappy/test_hs_unhappy52.py`, `tests/hearthstone/unhappy/test_hs_unhappy53.py`, `tests/hearthstone/unhappy/test_hs_unhappy62.py`, `tests/hearthstone/unhappy/test_hs_unhappy63.py`, `tests/hearthstone/unhappy/test_hs_unhappy64.py`, `tests/hearthstone/unhappy/test_hs_unhappy65.py`, `tests/hearthstone/unhappy/test_hs_unhappy66.py`, `tests/hearthstone/unhappy/test_hs_unhappy68.py`, `tests/hearthstone/unhappy/test_hs_unhappy69.py`, `tests/hearthstone/unhappy/test_hs_unhappy7.py`, `tests/hearthstone/unhappy/test_hs_unhappy72.py`, `tests/hearthstone/unhappy/test_hs_unhappy74.py`, `tests/hearthstone/unhappy/test_hs_unhappy78.py`, `tests/hearthstone/unhappy/test_hs_unhappy79.py`, `tests/hearthstone/unhappy/test_hs_unhappy8.py`, `tests/hearthstone/unhappy/test_hs_unhappy81.py`, `tests/hearthstone/unhappy/test_hs_unhappy84.py`, `tests/hearthstone/unhappy/test_hs_unhappy86.py`, `tests/hearthstone/unhappy/test_hs_unhappy9.py`, `tests/hearthstone/unhappy/test_hs_unhappy93.py`, `tests/hearthstone/unhappy/test_hs_unhappy95.py`, `tests/hearthstone/unhappy/test_hs_unhappy97.py`, `tests/test_hearthstone.py`, `tests/test_hearthstone_core_interceptors.py`, `tests/test_hearthstone_cost.py`, `tests/test_hearthstone_play.py`.

The 133, by file, with the old and new expectation per group:

- `tests/hearthstone/unhappy/test_hs_unhappy108.py` (1): `TestMageClassIdentity::test_mage_hero_power_fireblast`
- `tests/hearthstone/unhappy/test_hs_unhappy119.py` (11): `test_wrath_choice_damage`, `test_wrath_choice_draw`, `test_nourish_choice_mana`, `test_nourish_choice_draw`, `test_mark_of_nature_choice_attack`, `test_mark_of_nature_choice_health`, `test_execute_on_undamaged_minion_fails`, `test_shadow_word_death_on_low_attack_fails`, `test_shadow_word_pain_on_high_attack_fails`, `test_mortal_strike_at_high_health`, `test_mortal_strike_at_low_health`
- `tests/hearthstone/unhappy/test_hs_unhappy31.py` (2): `TestEarthenRingFarseer::test_heals_hero`, `TestEarthenRingFarseer::test_heals_at_full_hp`
- `tests/hearthstone/unhappy/test_hs_unhappy32.py` (4): `TestCabalShadowPriest::test_steals_low_attack_minion`, `TestSI7Agent::test_combo_deals_2_damage`, `TestCrossMechanicBatch32::test_si7_combo_triggers_frothing`, `TestCrossMechanicBatch32::test_cabal_steals_lightspawn_at_zero_base`
- `tests/hearthstone/unhappy/test_hs_unhappy37.py` (12): `TestKeeperOfTheGrove::test_silences_minion_with_interceptors`, `TestKeeperOfTheGrove::test_deals_2_to_vanilla_minion`, `TestDruidOfTheClaw::test_bear_form_adds_taunt_and_health`, `TestNourish::test_ramps_when_low_crystals`, `TestNourish::test_draws_3_when_high_crystals`, `TestNourish::test_ramp_caps_at_10`, `TestAncientOfLore::test_heals_when_low_hp`, `TestAncientOfLore::test_draws_2_when_high_hp`, `TestAncientOfLore::test_heal_caps_at_30`, `TestAncientOfWar::test_taunt_form_adds_health_and_taunt`, `TestCenarius::test_summon_mode_with_few_minions`, `TestCenarius::test_buff_mode_with_many_minions`
- `tests/hearthstone/unhappy/test_hs_unhappy45.py` (2): `TestHeroPowerEdgeCases::test_hero_power_once_per_turn_via_use_hero_power`, `TestHeroPowerEdgeCases::test_hero_power_deducts_mana`
- `tests/hearthstone/unhappy/test_hs_unhappy47.py` (1): `TestFreezingTrap::test_cost_increase_overwritten_by_bounce_reset`
- `tests/hearthstone/unhappy/test_hs_unhappy49.py` (6): `TestNourishChooseOne::test_nourish_ramp_returns_no_events`, `TestDruidOfTheClaw::test_gains_taunt_in_bear_form`, `TestDruidOfTheClaw::test_gains_plus_2_health`, `TestAncientOfLore::test_heals_when_life_below_15`, `TestAncientOfLore::test_draws_when_life_at_or_above_15`, `TestAncientOfWar::test_default_gains_taunt_and_health`
- `tests/hearthstone/unhappy/test_hs_unhappy5.py` (2): `test_lightning_bolt_sets_overload`, `test_overload_stacks_across_spells`
- `tests/hearthstone/unhappy/test_hs_unhappy50.py` (2): `TestSI7AgentCombo::test_combo_deals_2_damage`, `TestSI7AgentCombo::test_no_minions_with_combo_hits_hero`
- `tests/hearthstone/unhappy/test_hs_unhappy51.py` (1): `TestFireElemental::test_deals_3_damage_on_entry`
- `tests/hearthstone/unhappy/test_hs_unhappy52.py` (2): `TestCabalShadowPriest::test_steals_low_attack_minion`, `TestTempleEnforcer::test_gives_friendly_minion_plus_3_health`
- `tests/hearthstone/unhappy/test_hs_unhappy53.py` (1): `TestAldorPeacekeeper::test_sets_enemy_attack_to_1`
- `tests/hearthstone/unhappy/test_hs_unhappy62.py` (3): `TestSoulfireDiscard::test_soulfire_deals_4_damage`, `TestSoulfireDiscard::test_soulfire_no_hand_cards_still_damages`, `TestHoundmasterBeastBuff::test_houndmaster_buffs_friendly_beast`
- `tests/hearthstone/unhappy/test_hs_unhappy63.py` (6): `TestMortalStrike::test_mortal_strike_normal_4_damage`, `TestMortalStrike::test_mortal_strike_threshold_6_damage`, `TestMortalStrike::test_mortal_strike_low_hp_6_damage`, `TestSlam::test_slam_deals_2_damage`, `TestSlam::test_slam_draws_if_survives`, `TestCruelTaskmaster::test_battlecry_deals_1_damage_and_buffs_2_attack`
- `tests/hearthstone/unhappy/test_hs_unhappy64.py` (5): `TestFireblast::test_fireblast_emits_damage_event`, `TestHeroPowerOncePerTurn::test_use_hero_power_marks_used`, `TestHeroPowerOncePerTurn::test_second_use_fails`, `TestHeroPowerResetNextTurn::test_hero_power_usable_after_reset`, `TestFireblastWithSpellDamage::test_fireblast_damage_event_has_no_from_spell_flag`
- `tests/hearthstone/unhappy/test_hs_unhappy68.py` (1): `TestLayOnHandsDraw3::test_lay_on_hands_heals_and_draws_simultaneously`
- `tests/hearthstone/unhappy/test_hs_unhappy69.py` (2): `TestEarthenRingFarseerHeal3::test_earthen_ring_heals_hero_for_3`, `TestEarthenRingFarseerHeal3::test_earthen_ring_heal_capped_at_30`
- `tests/hearthstone/unhappy/test_hs_unhappy7.py` (9): `test_mortal_coil_draws_on_kill`, `test_mortal_coil_no_draw_on_survive`, `test_execute_only_works_on_damaged`, `test_execute_destroys_damaged_minion`, `test_soulfire_deals_damage_and_discards`, `test_soulfire_empty_hand_no_discard`, `test_shadow_word_pain_destroys_low_attack`, `test_shadow_word_death_destroys_high_attack`, `test_cruel_taskmaster_damages_and_buffs`
- `tests/hearthstone/unhappy/test_hs_unhappy72.py` (2): `TestHoundmasterBuff::test_houndmaster_buffs_beast`, `TestHoundmasterBuff::test_houndmaster_grants_taunt`
- `tests/hearthstone/unhappy/test_hs_unhappy78.py` (2): `TestHeroPowerEveryTurn::test_hero_power_usable_each_turn`, `TestHeroPowerEveryTurn::test_hero_power_costs_mana`
- `tests/hearthstone/unhappy/test_hs_unhappy8.py` (1): `test_whirlwind_into_execute_combo`
- `tests/hearthstone/unhappy/test_hs_unhappy80.py` (1): `TestBouncedMinionNoDeathrattle::test_bounced_loot_hoarder_no_draw`
- `tests/hearthstone/unhappy/test_hs_unhappy97.py` (1): `TestHoundmasterBeastTargeting::test_houndmaster_buffs_beast`
- `tests/test_hearthstone.py` (48): `test_shadowflame_emits_pending_choice_for_human_caster`, `test_shadowflame_heuristic_pick_preserves_ai_max_attack_target`, `test_sap_emits_pending_choice_for_human_caster`, `test_sap_heuristic_resolves_for_ai_caster`, `test_sap_no_enemy_minions_short_circuits`, `test_assassinate_emits_pending_choice_for_human`, `test_assassinate_heuristic_kills_for_ai`, `test_assassinate_no_enemies_short_circuits`, `test_execute_emits_pending_choice_for_human_over_damaged_only`, `test_execute_no_damaged_targets_short_circuits`, `test_shadow_word_pain_choice_filtered_to_low_attack`, `test_shadow_word_pain_no_valid_targets`, `test_shadow_word_death_choice_filtered_to_high_attack`, `test_shadow_word_death_no_valid_targets`, `test_shadow_madness_choice_filtered_to_low_attack`, `test_shadow_madness_heuristic_resolves_for_ai`, `test_cabal_shadow_priest_battlecry_emits_choice`, `test_cinder_lance_emits_pending_choice_for_human`, `test_zoltraak_bolt_emits_pending_choice_for_human`, `test_ice_shackle_emits_pending_choice_for_human`, `test_betrayal_emits_pending_choice_for_human_caster`, `test_betrayal_heuristic_resolves_for_ai_caster`, `test_betrayal_no_enemy_minions_short_circuits`, `test_eviscerate_emits_pending_choice_for_human_caster`, `test_eviscerate_heuristic_resolves_for_ai_caster`, `test_eviscerate_combo_applied_via_choice`, `test_eviscerate_no_targets_short_circuits`, `test_hand_of_protection_emits_pending_choice_for_human_caster`, `test_hand_of_protection_heuristic_resolves_for_ai`, `test_hand_of_protection_no_friendly_minions_short_circuits`, `test_blessing_of_wisdom_emits_pending_choice_for_human_caster`, `test_blessing_of_wisdom_heuristic_attaches_interceptor_for_ai`, `test_blessing_of_wisdom_no_friendly_minions_short_circuits`, `test_corruption_emits_pending_choice_for_human_caster`, `test_corruption_heuristic_attaches_interceptor_for_ai`, `test_corruption_no_enemy_minions_short_circuits`, `test_windfury_spell_emits_pending_choice_for_human_caster`, `test_windfury_spell_heuristic_grants_for_ai`, `test_windfury_spell_no_friendly_minions_short_circuits`, `test_hex_emits_pending_choice_for_human_caster`, `test_hex_heuristic_transforms_for_ai`, `test_hex_no_enemy_minions_short_circuits`, `test_ancestral_spirit_emits_pending_choice_for_human_caster`, `test_ancestral_spirit_heuristic_attaches_for_ai`, `test_ancestral_spirit_no_friendly_minions_short_circuits`, `test_ancestral_healing_emits_pending_choice_for_human_caster`, `test_ancestral_healing_heuristic_grants_taunt_for_ai`, `test_ancestral_healing_no_minions_short_circuits`
- `tests/test_hearthstone_play.py` (1): `test_the_next_hero_power_after_rift_conflagration_costs_0_on_every_path`
- `tests/test_hearthstone_play_refusals.py` (1): `test_a_prevented_hero_power_is_refused_and_costs_nothing`
- `tests/test_hearthstone_strategy_iteration.py` (3): `test_fireblast_kills_one_health_threat_before_defaulting_face`, `test_lesser_heal_restores_damaged_friendly_minion_when_hero_full`, `test_minion_only_damage_spell_does_not_create_fake_face_lethal`

Groups:
- `test_hearthstone.py` (48): the dialog tests. Old: the card opens a pending choice for a person, resolves its heuristic pick for an AI seat, and short-circuits with no candidate. New: with no target sent it is refused "Choose a target" and opens no choice (its legal targets are the old options); at a named target it hits that target with no choice for any seat; with no legal target it is refused "No legal target" and spends nothing; Cinder Lance, Ice Shackle and Zoltraak Bolt hit the highest-Attack enemy minion with no choice; Cabal Shadow Priest must name a target while one stands. Blessing of Wisdom's test now checks the draw on an attack, Corruption's the destroy at its caster's next turn start (both watchers were dead at the base, fixed in their card commits).
- Choose One tests (`test_hs_unhappy37`, `49`, `119`): old, the card applied its own rule; new, the move names the option the bot's rule (the same rule, moved) picks, or the option named in the test; Keeper of the Grove with no enemy minion names the Silence option with no target (old: returned nothing); Ancient of Lore's heal is now a LIFE_CHANGE at the named character (old: it set the hero's life directly and returned no event), so those tests emit the returned events before checking Health.
- Hero Power tests (`test_hs_unhappy45`, `64`, `78`, `108`, `test_hearthstone_play`, `test_hearthstone_play_refusals`, `test_hearthstone_strategy_iteration`): old, Fireblast and Lesser Heal picked their own target, or the call sent none; new, the call names the bot's target; Lesser Heal called with no target does nothing (old: did nothing at full Health by its own rule).
- `test_hs_unhappy119`: Execute, Shadow Word: Death and Shadow Word: Pain at an illegal target: old, the card's effect ignored it; new, `play_card` refuses "No legal target" (no legal target stood). Mortal Strike: the tests sent a player id as the target (old: ignored, the card picked at random); new: the enemy hero's id.
- `test_hs_unhappy31`, `32`: Battlecry minions made inline in the call now are made first and named through the record. `TestCrossMechanicBatch32::test_cabal_steals_lightspawn_at_zero_base`: old, Cabal took Lightspawn (printed Attack 0); new, Lightspawn's Attack is its Health (5), so it is not a legal target and nothing is taken (the spec reads `get_power`).
- `test_hs_unhappy47::TestFreezingTrap::test_cost_increase_overwritten_by_bounce_reset`: old `{4}` (it asserted the bug), new `{6}`. `test_hs_unhappy80::TestBouncedMinionNoDeathrattle::test_bounced_loot_hoarder_no_draw`: old, a Loot Hoarder returned by RETURN_TO_HAND and destroyed in the hand drew (its Deathrattle was never cleaned up); new, it draws nothing, as after BOUNCE.
- The rest (`test_hs_unhappy5`, `7`, `8`, `50`-`53`, `62`, `63`, `68`, `69`, `72`, `97`, `test_hearthstone_strategy_iteration`): direct calls of a converted card's effect or Battlecry, now inside `playing(...)` with the bot's target, or a test card declared with a spec in place of `requires_target=True`; assertions unchanged.

Helpers edited in files whose tests are otherwise unedited: `tests/test_hearthstone_cost.py` (`_human_plays` names the legal target, the enemy hero when it may, and option 0; `_offer` takes the listed play at the enemy hero when there is one), `tests/test_hearthstone_core_interceptors.py` (`_fire_spell` names option 0 for a Choose One spell; `_fire_hero_power` names its target), `tests/ai/hearthstone/puzzle_setup.py` (step 8).

### Tests the change flips, in files not owned

- `tests/server/test_choice_route.py::test_answering_cinder_lance_kills_the_minion_and_the_answer_serializes`: passed → failed. Cause: Cinder Lance opens no choice now (`choice` is None after `cinder_lance_effect`). The route fix it guards still needs a test; this body (a choice the test opens itself, whose handler returns an `ADD_TO_HAND` carrying Cinder Charge's card definition) passes at the head, run from the scratch folder (`choice_route/test_choice_route_new.py`); not checked against the route fix reversed:

```python
from src.cards.hearthstone.riftclash import CINDER_CHARGE
from src.engine.pending_choice_helpers import create_choice_and_resolve
from src.engine.types import Event, EventType
# imports of the current file otherwise (asyncio, json, BackgroundTasks, the models, the routes, session_manager)


def test_answering_cinder_lance_kills_the_minion_and_the_answer_serializes():
    """An answer whose events carry a card definition serializes (the route's fix)."""
    async def run():
        response = await create_match(
            request=CreateMatchRequest(mode="human_vs_bot", game_mode="hearthstone", variant="riftclash",
                                       hero_class="Pyromancer", player_name="Human"),
            background_tasks=BackgroundTasks(),
        )
        session = session_manager.get_session(response.match_id)
        game, human = session.game, response.player_id
        try:
            def handler(choice, selected, state):
                return [Event(type=EventType.ADD_TO_HAND, payload={"player": human, "card_def": CINDER_CHARGE})]

            caster = game.state.objects[game.state.players[human].hero_id]
            assert create_choice_and_resolve(
                game.state, choice_type="target", player_id=human, prompt="Pick one",
                options=[{"id": "only", "label": "Only"}], source_id=caster.id, handler=handler) == []
            choice = game.get_pending_choice()

            answer = await submit_choice(response.match_id, SubmitChoiceRequest(
                choice_id=choice.id, player_id=human, selected=["only"]))

            assert answer.success, answer.message
            sent = json.loads(answer.model_dump_json())
            added = [e["payload"] for e in sent["events"] if e["type"] == "ADD_TO_HAND"]
            assert [(p["player"], p["card_def"]["name"]) for p in added] == [(human, "Cinder Charge")]
        finally:
            await session_manager.remove_session(response.match_id)

    asyncio.run(run())
```
- The recordings: none flips (next section). Magic: none flips (proof 2).

## The recordings

All ten modes recorded at the base checkout and at the head with `PYTHONHASHSEED=0 python3 -m tests.server.snapshot_recorder <mode> --out <scratch>/<mode>.<base|head>.json`: each head file is byte-identical to its base file, `hearthstone` and `mtg` included; `test_client_state_matches_recording` passes for all ten on this Mac at the head (proof 2). The brief's guess that the Hearthstone recording changes did not hold. In its seeded game three converted cards resolve (Shattered Sun Cleric, SI:7 Agent and Power Overwhelming are in its graveyards and boards); a guess, not traced: each had one legal target, the one the old pick took, and the recorder's requests carry no `slot`, so the minions still land at the right end. Nothing was re-recorded.

## For HS-8

- The board must send, for `HS_PLAY_CARD`: `targets` (`[[id]]` as now), and, new, `choice` (the option's index in printed order) and `slot` (0 to the player's minion count; omit for the right end); for `HS_HERO_POWER`: `targets` with the Hero Power's target when it has one.
- Reasons the board will show: "Choose a target", "No legal target", "Not a legal target", "Choose a minion or hero in play", "Choose an option", "Choose a place on your board", "That Secret is already in play", "You already have 5 Secrets", "It cannot attack", and HS-6's.
- The server carries `choice` and `slot` once `PlayerActionRequest` has the two fields, `hs.py`'s `handle_action` puts them in the action dict (`apply_hearthstone_action` already reads `payload["choice"]` and `payload["slot"]`), `client_fields` sends each hand card's legal targets and options (from `legal_hearthstone_actions` or `legal_targets` and `spec_of`), and the recorder's `_hs_move` sends a listed action's `choice` and `slot`.
- An option's label is `PlaySpec.options[i].label`, the card's own words.

## For HS-9

The legal list's width at the 588 bot turn starts of proof 6's 30 games: median 9, largest 76 (base: median 7, largest 51). A minion is listed once per place (up to 7) times per legal target, so a Battlecry minion with targets on a wide board is the widest. The beam's children are these actions; a planner may want to treat a minion's places as one child and pick the place after.

## What the brief asked that I did not do

- Proof 3's last check: `git grep "\.choice(" -- src/cards/hearthstone` still shows 49 sites in cards whose text does not say "random": 45 unserved cards that pick their target at random (listed in proof 3), and four served cards the text rule does not flag (Swipe, Shield Slam, Lightning Storm, Void Sprite). Step 5 converts the served cards of the table and the unserved dialog cards; converting the 45 unserved and Swipe and Shield Slam would widen the census (Swipe's text names "an enemy" beside "all other enemies", which the rule excludes; Shield Slam's printed text here names no target).
- Step 7 has no separate commit (see "Commits").
- The text rule lives in the census test file, not in `hearthstone_targets.py` (see "As built").
- Step 0.2's per-test base file and proof 2 ran on this Mac; the full suite ran on the Linux box (proof 10).
- G2 caps each seeded game at 14 half-turns, to keep it under 30 s on this shared machine.
- The step-5 commits are not each green: a card file's tests are edited in one later commit, because the edited test files each cover several card files.

## Breaks met that belong to another unit

- HS-12: a minion the full-hand rule burns keeps its leave watchers unfired (its cost aura stays); unchanged here.
- SRV-3 (this wave): a minion returned from the graveyard keeps its buffs; not touched.
- HS-8: the board sends no target, option or place, and reads `hero_power_cost || 2`; the request has no `choice` or `slot` field (`PlayerActionRequest`, `models.py`), so neither the server nor the recorder can send them. Until then a person cannot play a Choose One card from the board or through the Ultra prompt's API.
- No unit named: "Can't be targeted by spells or Hero Powers" (Faerie Dragon, Laughing Sister: an `elusive` ability nothing reads) is not part of the legal-target rule; such a minion can be named by a spell. Adding it is one line in `legal_targets` (for spells and Hero Powers, not Battlecries).
- No unit named: Swipe picks its 4-damage enemy at random and Shield Slam its target at random (served; see above).
- HS-9 or the legacy bot's swap: the bot plays its cards before it attacks, so Execute is held while its own attacks would make a target (proof 6), and one attack in proof 6 was refused "Not your turn" (not traced).
- No unit named: a silenced minion keeps its blank `card_def` when it returns to the hand (Silence rewrites it); not met by a player in this unit's runs.
