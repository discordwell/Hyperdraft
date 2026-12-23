"""Engine rules the Magic cards rely on: deathtouch, lifelink, a blocker that
is gone, graveyard abilities after a death, tokens from every payload shape,
counter costs and cost parts the engine cannot read.

Each case runs through the engine's own path: ``CombatManager.run_combat``,
``Game.emit``, ``register_activated_ability`` and
``PrioritySystem.get_legal_actions``. Creatures carry keyword abilities, not
rules text.
"""
import pytest

from src.cards import ALL_CARDS
from src.engine import AttackDeclaration, BlockDeclaration, Game
from src.engine.types import CardType, Characteristics, Event, EventType, ZoneType


def _creature(game, owner_id, name, power, toughness, *keywords):
    obj = game.create_object(
        name=name,
        owner_id=owner_id,
        zone=ZoneType.BATTLEFIELD,
        characteristics=Characteristics(
            types={CardType.CREATURE},
            power=power,
            toughness=toughness,
            abilities=[{'keyword': k} for k in keywords],
        ),
    )
    obj.entered_zone_at = -1  # may attack this turn
    obj.state.summoning_sickness = False  # may pay {T} this turn
    return obj


def _game():
    game = Game()
    attacker_player = game.add_player("Attacker")
    defender = game.add_player("Defender")
    game.turn_manager.turn_state.active_player_id = attacker_player.id
    return game, attacker_player, defender


async def _fight(game, defender, attacker, blockers):
    """One combat: ``attacker`` attacks ``defender``, each of ``blockers`` blocks it."""
    game.set_attack_handler(lambda pid, legal: [AttackDeclaration(attacker.id, defender.id)])
    game.set_block_handler(
        lambda pid, attacks, legal: [BlockDeclaration(b.id, attacker.id) for b in blockers]
    )
    return await game.combat_manager.run_combat()


def _damage_to(events, target_id):
    return sum(
        e.payload['amount'] for e in events
        if e.type == EventType.DAMAGE and e.payload['target'] == target_id
    )


def _damage(game, source, target, amount):
    game.emit(Event(
        type=EventType.DAMAGE,
        payload={'target': target.id, 'amount': amount, 'source': source.id},
        source=source.id,
    ))


def _in_graveyard(game, obj):
    return obj.zone == ZoneType.GRAVEYARD and obj.id in game.state.zones[f"graveyard_{obj.owner}"].objects


def _life(game, player):
    return game.state.players[player.id].life


# --- Deathtouch ------------------------------------------------------------

async def test_deathtouch_attacker_kills_its_bigger_blocker():
    game, a, d = _game()
    attacker = _creature(game, a.id, "Viper", 1, 1, 'deathtouch')
    bear = _creature(game, d.id, "Bear", 3, 3)

    events = await _fight(game, d, attacker, [bear])

    assert _in_graveyard(game, bear)
    assert _damage_to(events, attacker.id) == 3


async def test_deathtouch_blocker_and_its_attacker_both_die():
    game, a, d = _game()
    attacker = _creature(game, a.id, "Brute", 4, 4)
    blocker = _creature(game, d.id, "Viper", 1, 1, 'deathtouch')

    await _fight(game, d, attacker, [blocker])

    assert _in_graveyard(game, attacker)
    assert _in_graveyard(game, blocker)


def test_deathtouch_damage_outside_combat_is_lethal():
    game, a, d = _game()
    viper = _creature(game, a.id, "Viper", 1, 1, 'deathtouch')
    giant = _creature(game, d.id, "Giant", 5, 5)

    _damage(game, viper, giant, 1)
    game.check_state_based_actions()

    assert _in_graveyard(game, giant)


def test_damage_without_deathtouch_is_not_lethal():
    game, a, d = _game()
    bear = _creature(game, a.id, "Bear", 1, 1)
    giant = _creature(game, d.id, "Giant", 5, 5)

    _damage(game, bear, giant, 1)
    game.check_state_based_actions()

    assert giant.zone == ZoneType.BATTLEFIELD
    assert giant.state.damage == 1


# --- Lifelink --------------------------------------------------------------

async def test_unblocked_double_strike_lifelink_gains_each_time_it_deals_damage():
    game, a, d = _game()
    attacker = _creature(game, a.id, "Lifelinker", 5, 5, 'double_strike', 'lifelink')

    await _fight(game, d, attacker, [])

    assert (_life(game, a), _life(game, d)) == (30, 10)


async def test_lifelink_damage_to_a_blocker_gains_that_much():
    game, a, d = _game()
    attacker = _creature(game, a.id, "Lifelinker", 3, 3, 'lifelink')
    wall = _creature(game, d.id, "Wall", 0, 5)

    await _fight(game, d, attacker, [wall])

    assert wall.state.damage == 3
    assert (_life(game, a), _life(game, d)) == (23, 20)


def test_lifelink_damage_outside_combat_gains_that_much():
    game, a, d = _game()
    lifelinker = _creature(game, a.id, "Lifelinker", 2, 2, 'lifelink')
    giant = _creature(game, d.id, "Giant", 5, 5)

    _damage(game, lifelinker, giant, 2)

    assert _life(game, a) == 22


def test_damage_without_lifelink_gains_nothing():
    game, a, d = _game()
    bear = _creature(game, a.id, "Bear", 2, 2)

    game.emit(Event(
        type=EventType.DAMAGE,
        payload={'target': d.id, 'amount': 2, 'source': bear.id},
        source=bear.id,
    ))

    assert (_life(game, a), _life(game, d)) == (20, 18)


# --- A blocker that is gone --------------------------------------------------

async def test_double_striker_deals_nothing_once_its_blocker_is_gone():
    # First-strike step: 3 to the 2/2, which dies. Regular step: the attacker
    # is still blocked, has no blocker left and no trample, so it deals no
    # combat damage (CR 510.1c).
    game, a, d = _game()
    attacker = _creature(game, a.id, "Double", 3, 3, 'double_strike')
    blocker = _creature(game, d.id, "Bear", 2, 2)

    events = await _fight(game, d, attacker, [blocker])

    from_attacker = [
        (e.payload['target'], e.payload['amount']) for e in events
        if e.type == EventType.DAMAGE and e.payload['source'] == attacker.id
    ]
    assert from_attacker == [(blocker.id, 3)]
    assert _in_graveyard(game, blocker)
    assert _life(game, d) == 20


async def test_attacker_splits_damage_among_its_blockers_still_there():
    game, a, d = _game()
    attacker = _creature(game, a.id, "Double", 4, 4, 'double_strike')
    small = _creature(game, d.id, "Small", 1, 1)
    wall = _creature(game, d.id, "Wall", 0, 9)

    events = await _fight(game, d, attacker, [small, wall])

    # First strike: 1 kills the 1/1 and 3 go to the wall. Regular step: all 4 to the wall.
    assert _damage_to(events, small.id) == 1
    assert _damage_to(events, wall.id) == 7
    assert _life(game, d) == 20


# --- Graveyard abilities after a death ----------------------------------------

def _skeleton_with_two_swamps(game, player):
    for _ in range(2):
        swamp = game.create_object(
            name="Swamp", owner_id=player.id, zone=ZoneType.BATTLEFIELD,
            characteristics=ALL_CARDS["Swamp"].characteristics, card_def=ALL_CARDS["Swamp"],
        )
        swamp.entered_zone_at = -1
    card = ALL_CARDS["Reassembling Skeleton"]
    return game.create_object(
        name=card.name, owner_id=player.id, zone=ZoneType.BATTLEFIELD,
        characteristics=card.characteristics, card_def=card,
    )


def _offered(game, player, obj):
    return [
        la.description for la in game.priority_system.get_legal_actions(player.id)
        if la.source_id == obj.id
    ]


RETURN_SKELETON = (
    "Activate Reassembling Skeleton: "
    "Return this card from your graveyard to the battlefield tapped"
)


@pytest.mark.parametrize("event_type", [EventType.OBJECT_DESTROYED, EventType.SACRIFICE])
def test_skeleton_that_dies_offers_its_graveyard_ability(event_type):
    game, a, _ = _game()
    skeleton = _skeleton_with_two_swamps(game, a)

    game.emit(Event(type=event_type, payload={'object_id': skeleton.id}, controller=a.id))

    assert _in_graveyard(game, skeleton)
    assert _offered(game, a, skeleton) == [RETURN_SKELETON]


def test_skeleton_sacrificed_without_games_alias_offers_its_graveyard_ability():
    """Game turns SACRIFICE into ZONE_CHANGE before it resolves, so the case
    above never reaches the SACRIFICE handler. Without that alias the handler
    moves the card itself and must run its graveyard setup too."""
    game, a, _ = _game()
    skeleton = _skeleton_with_two_swamps(game, a)
    sacrifice = Event(type=EventType.SACRIFICE, payload={'object_id': skeleton.id}, controller=a.id)
    aliases = [
        iid for iid, i in game.state.interceptors.items()
        if i.source == "SYSTEM" and i.filter(sacrifice, game.state)
    ]
    assert aliases
    for iid in aliases:
        del game.state.interceptors[iid]

    game.emit(sacrifice)

    assert _in_graveyard(game, skeleton)
    assert _offered(game, a, skeleton) == [RETURN_SKELETON]


def test_skeleton_killed_by_damage_offers_its_graveyard_ability():
    game, a, d = _game()
    skeleton = _skeleton_with_two_swamps(game, a)
    bear = _creature(game, d.id, "Bear", 2, 2)

    _damage(game, bear, skeleton, 2)
    game.check_state_based_actions()

    assert _in_graveyard(game, skeleton)
    assert _offered(game, a, skeleton) == [RETURN_SKELETON]


# --- Tokens from every payload shape --------------------------------------

def _make_tokens(game, events):
    """Emit the CREATE_TOKEN events among ``events``; return the tokens made."""
    made = []
    for event in events:
        if event.type == EventType.CREATE_TOKEN:
            game.emit(event)
            made.extend(game.state.objects[oid] for oid in event.payload.get('object_ids', []))
    return made


def test_haunt_the_networks_flat_thopter_payload_makes_flying_thopters():
    from types import SimpleNamespace

    from src.cards.aetherdrift import _haunt_the_network_execute
    from src.engine.queries import has_ability

    game, a, d = _game()
    choice = SimpleNamespace(player=a.id, source_id=None)

    thopters = _make_tokens(game, _haunt_the_network_execute(choice, [d.id], game.state))

    assert len(thopters) == 2
    for thopter in thopters:
        assert thopter.name == "Thopter"
        assert (thopter.characteristics.power, thopter.characteristics.toughness) == (1, 1)
        assert thopter.characteristics.types == {CardType.ARTIFACT, CardType.CREATURE}
        assert thopter.characteristics.subtypes == {"Thopter"}
        assert has_ability(thopter, 'flying', game.state)


def test_token_data_payload_makes_the_named_token():
    # The payload shape of Rocketeer Boostbuggy's Treasure (aetherdrift.py).
    game, a, _ = _game()
    [treasure] = _make_tokens(game, [Event(
        type=EventType.CREATE_TOKEN,
        payload={
            'controller': a.id,
            'name': 'Treasure',
            'token_data': {
                'name': 'Treasure',
                'types': {CardType.ARTIFACT},
                'subtypes': {'Treasure'},
                'colors': set(),
                'mana_cost': '',
                'text': '{T}, Sacrifice this token: Add one mana of any color.',
                'is_token': True,
            },
        },
    )])

    assert treasure.name == "Treasure"
    assert treasure.characteristics.types == {CardType.ARTIFACT}
    assert treasure.characteristics.subtypes == {"Treasure"}


def test_flat_payload_with_string_abilities_makes_a_flying_spirit():
    from types import SimpleNamespace

    from src.cards.outlaws_thunder_junction import _phantom_interference_spirit
    from src.engine.queries import has_ability

    game, a, _ = _game()
    spell = SimpleNamespace(id="spell", controller=a.id)

    [spirit] = _make_tokens(game, _phantom_interference_spirit(spell, game.state, []))

    assert spirit.name == "Spirit"
    assert (spirit.characteristics.power, spirit.characteristics.toughness) == (2, 2)
    assert has_ability(spirit, 'flying', game.state)


def test_string_keyword_ability_on_a_token_is_a_keyword():
    from src.engine.queries import has_ability

    game, a, _ = _game()
    [samurai] = _make_tokens(game, [Event(type=EventType.CREATE_TOKEN, payload={
        'controller': a.id,
        'token': {'name': 'Samurai', 'types': {CardType.CREATURE}, 'subtypes': {'Samurai'},
                  'power': 2, 'toughness': 2, 'abilities': ['first_strike']},
    })])

    assert has_ability(samurai, 'first_strike', game.state)
    assert samurai.characteristics.abilities == [{'keyword': 'first_strike'}]


def test_string_ability_text_on_a_token_is_kept_as_text():
    from src.engine.queries import has_ability

    game, a, _ = _game()
    [clue] = _make_tokens(game, [Event(type=EventType.CREATE_TOKEN, payload={
        'controller': a.id,
        'token': {'name': 'Clue', 'types': {CardType.ARTIFACT}, 'subtypes': {'Clue'},
                  'abilities': ['{2}, Sacrifice: Draw a card.']},
    })])

    assert has_ability(clue, 'flying', game.state) is False
    assert clue.characteristics.abilities == [{'text': '{2}, Sacrifice: Draw a card.'}]


def test_object_created_string_abilities_are_keywords():
    # OBJECT_CREATED shares the rule: Wilds of Eldraine's Bird token shape.
    from src.engine.queries import has_ability

    game, a, _ = _game()
    event = Event(type=EventType.OBJECT_CREATED, payload={
        'controller': a.id, 'name': 'Bird Token', 'power': 1, 'toughness': 1,
        'types': {CardType.CREATURE}, 'subtypes': {'Bird'}, 'abilities': ['flying'],
        'is_token': True,
    })
    game.emit(event)

    bird = game.state.objects[event.payload['object_id']]
    assert has_ability(bird, 'flying', game.state)


def test_mirror_image_tokens_still_have_taunt():
    from src.engine.hearthstone_play import play_card

    from src.cards.hearthstone.hero_powers import HERO_POWERS
    from src.cards.hearthstone.heroes import HEROES
    from src.cards.hearthstone.mage import MIRROR_IMAGE
    from src.engine.queries import has_ability

    game = Game(mode="hearthstone")
    mage = game.add_player("Mage", life=30)
    warrior = game.add_player("Warrior", life=30)
    game.setup_hearthstone_player(mage, HEROES["Mage"], HERO_POWERS["Mage"])
    game.setup_hearthstone_player(warrior, HEROES["Warrior"], HERO_POWERS["Warrior"])
    game.turn_manager.set_turn_order([mage.id, warrior.id])
    game.state.active_player = mage.id
    game.turn_manager.hs_turn_state.active_player_id = mage.id
    mage.mana_crystals = mage.mana_crystals_available = 1
    card = game.create_object(
        name=MIRROR_IMAGE.name, owner_id=mage.id, zone=ZoneType.HAND,
        characteristics=MIRROR_IMAGE.characteristics, card_def=MIRROR_IMAGE,
    )

    play_card(game, mage.id, card.id)

    images = [
        game.state.objects[oid] for oid in game.state.zones["battlefield"].objects
        if game.state.objects[oid].name == "Mirror Image"
    ]
    assert len(images) == 2
    assert all(has_ability(image, 'taunt', game.state) for image in images)


# --- Counter costs -----------------------------------------------------------

async def _activate(game, player, obj, ability_id=None):
    """Activate ``obj``'s offered ability (the first, or ``ability_id``)."""
    from src.engine import PlayerAction

    action = next(
        la for la in game.priority_system.get_legal_actions(player.id)
        if la.source_id == obj.id and (ability_id is None or la.ability_id == ability_id)
    )
    await game.priority_system._execute_action(PlayerAction(
        type=action.type, player_id=player.id, source_id=obj.id, ability_id=action.ability_id,
    ))


async def test_remove_a_charge_counter_cost_removes_one():
    from src.engine import make_artifact
    from src.engine.activated import register_activated_ability

    game, a, _ = _game()
    card = make_artifact(name="Battery", text="{T}, Remove a charge counter from this: You gain 1 life.")
    battery = game.create_object(
        name=card.name, owner_id=a.id, zone=ZoneType.BATTLEFIELD,
        characteristics=card.characteristics, card_def=card,
    )
    register_activated_ability(battery, "{T}, Remove a charge counter from this", lambda o, s, t: [])
    battery.state.counters["charge"] = 3

    await _activate(game, a, battery)

    assert battery.state.counters["charge"] == 2
    removed = [
        e.payload['amount'] for e in game.state.event_log
        if e.type == EventType.COUNTER_REMOVED and e.payload['object_id'] == battery.id
    ]
    assert removed == [1]


@pytest.mark.parametrize("ability_id, after_paying, after_resolving", [
    ("activated:0", 4, 5),  # +1
    ("activated:1", 1, 1),  # -3
])
async def test_ral_registered_loyalty_abilities_move_loyalty_exactly(ability_id, after_paying, after_resolving):
    from src.engine.turn import Phase, Step

    game, a, _ = _game()
    turn = game.turn_manager.turn_state
    turn.phase, turn.step = Phase.PRECOMBAT_MAIN, Step.MAIN
    card = ALL_CARDS["Ral, Crackling Wit"]
    ral = game.create_object(
        name=card.name, owner_id=a.id, zone=ZoneType.BATTLEFIELD,
        characteristics=card.characteristics, card_def=card,
    )
    ral.state.counters["loyalty"] = 4
    ral.entered_zone_at = -1

    await _activate(game, a, ral, ability_id)
    assert ral.state.counters["loyalty"] == after_paying

    for event in game.priority_system.stack.resolve_top() or []:
        game.emit(event)
    assert ral.state.counters["loyalty"] == after_resolving


# --- Cost parts the engine cannot read ---------------------------------------

def test_remove_a_counter_with_no_from_comes_off_the_abilitys_own_permanent():
    from src.engine.activated import parse_activation_cost

    mana, requires_tap, sac_self, discard_self, exile_self, plan, counter = parse_activation_cost(
        '{T}, Remove a water counter'
    )

    assert requires_tap is True
    assert counter == ('water', 1)
    assert (mana, sac_self, discard_self, exile_self, plan) == (None, False, False, False, None)


def test_cost_part_the_engine_cannot_read_is_kept_in_the_plan():
    from src.engine.activated import parse_activation_cost

    *_, plan, counter = parse_activation_cost('{1}, Collect evidence 4')

    assert [(step.kind, step.text) for step in plan] == [('unreadable', 'Collect evidence 4')]
    assert counter is None


async def test_ability_with_a_cost_part_the_engine_cannot_read_is_not_offered():
    from src.engine.activated import register_activated_ability

    game, a, _ = _game()
    host = _creature(game, a.id, "Host", 2, 2)
    game.create_object(  # mana value 4 in the graveyard: the printed cost could be paid
        name="Evidence", owner_id=a.id, zone=ZoneType.GRAVEYARD,
        characteristics=Characteristics(types={CardType.SORCERY}, mana_cost="{4}"),
    )
    register_activated_ability(host, "{T}, Collect evidence 4", lambda o, s, t: [])

    assert _offered(game, a, host) == []


# --- What must not change ------------------------------------------------------

async def test_trampler_blocked_by_a_1_1_still_deals_4_to_the_player():
    game, a, d = _game()
    trampler = _creature(game, a.id, "Trampler", 5, 5, 'trample')
    chump = _creature(game, d.id, "Chump", 1, 1)

    events = await _fight(game, d, trampler, [chump])

    assert _damage_to(events, chump.id) == 1
    assert _life(game, d) == 16
