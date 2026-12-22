"""Magic engine rules the human seat relies on (MTG-5): one turn-start rule for
attackers, awaited combat handlers, costs that ask which permanent or card
pays them, loyalty counted once, and indestructible.

Each test runs the engine's own path (``CombatManager.run_combat``,
``PrioritySystem.get_legal_actions`` and ``_execute_action``, the
state-based-action check) on a bare MTG ``Game``.
"""
from src.engine import AttackDeclaration, BlockDeclaration, Game
from src.engine.types import CardType, Characteristics, ZoneType


# ---------------------------------------------------------------------------
# Harness
# ---------------------------------------------------------------------------


def _game():
    game = Game()
    a = game.add_player("A")
    b = game.add_player("B")
    game.turn_manager.turn_order = [a.id, b.id]
    game.turn_manager.turn_state.active_player_id = a.id
    game.state.turn_start_timestamp = game.state.next_timestamp()
    return game, a, b


def _creature(game, owner_id, name, power=2, toughness=2, *keywords, new=False, types=None):
    """A creature on the battlefield since before this turn, or (``new``)
    since after it began."""
    obj = game.create_object(
        name=name, owner_id=owner_id, zone=ZoneType.BATTLEFIELD,
        characteristics=Characteristics(
            types=set(types or {CardType.CREATURE}), power=power, toughness=toughness,
            abilities=[{"keyword": k} for k in keywords]),
    )
    obj.entered_zone_at = game.state.next_timestamp() if new else -1
    obj.state.summoning_sickness = new
    return obj


# ---------------------------------------------------------------------------
# One turn-start rule for attackers, and awaited combat handlers
# ---------------------------------------------------------------------------


async def test_a_creature_that_entered_this_turn_cannot_attack_and_one_with_haste_can():
    game, a, b = _game()
    old = _creature(game, a.id, "Old Bear")
    fresh = _creature(game, a.id, "Fresh Bear", new=True)
    hasty = _creature(game, a.id, "Hasty Bear", 2, 2, "haste", new=True)
    offered = []

    def attack_with_everything(pid, legal):
        offered.extend(legal)
        return [AttackDeclaration(cid, b.id) for cid in legal]
    game.set_attack_handler(attack_with_everything)
    game.set_block_handler(lambda pid, attacks, legal: [])
    await game.combat_manager.run_combat()
    assert sorted(offered) == sorted([old.id, hasty.id])
    assert sorted(d.attacker_id for d in game.combat_manager.combat_state.attackers) == sorted([old.id, hasty.id])
    assert fresh.state.attacking is False


async def test_an_async_attack_and_block_handler_is_awaited():
    """A person's declaration is a pending request, so the handler is async;
    its declarations are the ones combat uses."""
    game, a, b = _game()
    first = _creature(game, a.id, "First", 3, 3)
    second = _creature(game, a.id, "Second", 3, 3)
    wall = _creature(game, b.id, "Wall", 0, 4)

    async def attack(pid, legal):
        return [AttackDeclaration(first.id, b.id)]

    async def block(pid, attacks, legal):
        return [BlockDeclaration(wall.id, first.id)]
    game.set_attack_handler(attack)
    game.set_block_handler(block)
    await game.combat_manager.run_combat()
    state = game.combat_manager.combat_state
    assert [d.attacker_id for d in state.attackers] == [first.id]
    assert [(d.blocker_id, d.blocking_attacker_id) for d in state.blockers] == [(wall.id, first.id)]
    assert first.state.tapped and not second.state.tapped
    assert wall.state.damage == 3


# ---------------------------------------------------------------------------
# Costs that need a choice
# ---------------------------------------------------------------------------


def _card(game, owner_id, card_def):
    """``card_def`` on the battlefield (its setup run once), there since before this turn."""
    obj = game.create_object(name=card_def.name, owner_id=owner_id, zone=ZoneType.BATTLEFIELD,
                             characteristics=card_def.characteristics, card_def=card_def)
    obj.entered_zone_at = -1
    obj.state.summoning_sickness = False
    return obj


def _host(game, owner_id, cost, name="Host"):
    """A creature with one registered ability whose cost is ``cost``."""
    from src.engine.activated import register_activated_ability
    from src.engine.types import Event, EventType

    obj = _creature(game, owner_id, name, 2, 2)
    register_activated_ability(
        obj, cost, lambda o, st, t: [Event(type=EventType.LIFE_CHANGE, payload={"player": o.controller, "amount": 1})],
        description="You gain 1 life.")
    return obj


def _main(game, player_id):
    from src.engine.turn import Phase, Step

    ts = game.turn_manager.turn_state
    ts.active_player_id, ts.phase, ts.step = player_id, Phase.PRECOMBAT_MAIN, Step.MAIN


def _mana(game, player_id, **colours):
    from src.engine.mana import ManaType

    for colour, n in colours.items():
        for _ in range(n):
            game.mana_system.produce_mana(player_id, getattr(ManaType, colour), 1)


def _offered(game, player_id, source):
    return [la.ability_id for la in game.priority_system.get_legal_actions(player_id)
            if la.source_id == source.id and (la.ability_id or "").startswith("activated:")]


async def _activate(game, player_id, source, targets=None):
    """Activate ``source``'s ``activated:0`` the way the priority loop does."""
    from src.engine.priority import ActionType, PlayerAction

    action = PlayerAction(type=ActionType.ACTIVATE_ABILITY, player_id=player_id,
                          source_id=source.id, ability_id="activated:0", targets=targets or [])
    return await game.priority_system._execute_action(action)


def _answer(game, player_id, picked_ids):
    choice = game.get_pending_choice()
    ok, message, events = game.submit_choice(choice.id, player_id, picked_ids)
    assert ok, message
    return choice, events


async def test_vampiric_rites_sacrifices_the_creature_its_controller_chose():
    from src.cards.foundations import VAMPIRIC_RITES

    game, a, b = _game()
    _main(game, a.id)
    rites = _card(game, a.id, VAMPIRIC_RITES)
    first = _creature(game, a.id, "First")
    second = _creature(game, a.id, "Second")
    _mana(game, a.id, COLORLESS=1, BLACK=1)
    assert _offered(game, a.id, rites) == ["activated:0"]
    assert await _activate(game, a.id, rites) == []
    choice, events = _answer(game, a.id, [second.id])
    assert choice.choice_type == "sacrifice" and choice.min_choices == choice.max_choices == 1
    assert sorted(o["id"] for o in choice.options) == sorted([first.id, second.id])
    assert second.zone == ZoneType.GRAVEYARD and first.zone == ZoneType.BATTLEFIELD
    assert len(game.stack.items) == 1


async def test_wanderbrine_trapper_taps_the_creature_chosen_and_not_itself_twice():
    from src.cards.lorwyn_eclipsed import WANDERBRINE_TRAPPER
    from src.engine.targeting import Target

    game, a, b = _game()
    _main(game, a.id)
    trapper = _card(game, a.id, WANDERBRINE_TRAPPER)
    first = _creature(game, a.id, "First")
    second = _creature(game, a.id, "Second")
    prey = _creature(game, b.id, "Prey")
    _mana(game, a.id, COLORLESS=1)
    assert _offered(game, a.id, trapper) == ["activated:0"]
    await _activate(game, a.id, trapper, targets=[[Target(id=prey.id, is_player=False)]])
    choice, _ = _answer(game, a.id, [second.id])
    assert choice.choice_type == "tap"
    assert sorted(o["id"] for o in choice.options) == sorted([first.id, second.id])
    assert trapper.state.tapped and second.state.tapped and not first.state.tapped


async def test_blight_1_puts_the_counter_on_the_creature_chosen():
    from src.cards.lorwyn_eclipsed import GRISTLE_GLUTTON

    game, a, b = _game()
    _main(game, a.id)
    glutton = _card(game, a.id, GRISTLE_GLUTTON)
    other = _creature(game, a.id, "Other", 3, 3)
    assert _offered(game, a.id, glutton) == ["activated:0"]
    await _activate(game, a.id, glutton)
    choice, _ = _answer(game, a.id, [other.id])
    assert choice.choice_type == "blight"
    assert other.state.counters.get("-1/-1") == 1 and not glutton.state.counters.get("-1/-1")
    assert glutton.state.tapped


async def test_exile_a_card_from_your_graveyard_exiles_the_one_chosen():
    game, a, b = _game()
    _main(game, a.id)
    host = _host(game, a.id, "{T}, Exile a card from your graveyard")
    cards = [game.create_object(name=f"Card {i}", owner_id=a.id, zone=ZoneType.GRAVEYARD,
                                characteristics=Characteristics(types={CardType.INSTANT}))
             for i in range(3)]
    await _activate(game, a.id, host)
    choice, _ = _answer(game, a.id, [cards[1].id])
    assert choice.choice_type == "exile_from_graveyard"
    assert [c.zone for c in cards] == [ZoneType.GRAVEYARD, ZoneType.EXILE, ZoneType.GRAVEYARD]


async def test_remove_a_counter_asks_which_kind_when_there_are_several():
    game, a, b = _game()
    _main(game, a.id)
    host = _host(game, a.id, "{T}, Remove a counter from this creature")
    host.state.counters.update({"-1/-1": 1, "charge": 2})
    await _activate(game, a.id, host)
    choice, _ = _answer(game, a.id, ["charge"])
    assert choice.choice_type == "remove_counter"
    assert sorted(o["id"] for o in choice.options) == ["-1/-1", "charge"]
    assert host.state.counters == {"-1/-1": 1, "charge": 1}


def test_a_sacrifice_with_no_candidate_is_not_offered():
    game, a, b = _game()
    _main(game, a.id)
    host = _host(game, a.id, "{T}, Sacrifice another creature")
    assert _offered(game, a.id, host) == []
    _creature(game, a.id, "Fodder")
    assert _offered(game, a.id, host) == ["activated:0"]


async def test_a_cost_with_exactly_one_candidate_is_paid_without_asking():
    game, a, b = _game()
    _main(game, a.id)
    host = _host(game, a.id, "{T}, Sacrifice another creature")
    fodder = _creature(game, a.id, "Fodder")
    events = await _activate(game, a.id, host)
    assert game.get_pending_choice() is None
    assert fodder.zone == ZoneType.GRAVEYARD and host.zone == ZoneType.BATTLEFIELD
    assert any(e.type.name == "ACTIVATE" for e in events)


async def test_a_bot_pays_its_choice_at_once_with_its_least_valuable_creature():
    from src.cards.foundations import VAMPIRIC_RITES

    game, a, b = _game()
    game.set_ai_player(a.id)
    _main(game, a.id)
    rites = _card(game, a.id, VAMPIRIC_RITES)
    big = _creature(game, a.id, "Big", 4, 4)
    token = _creature(game, a.id, "Token", 1, 1)
    token.state.is_token = True
    _mana(game, a.id, COLORLESS=1, BLACK=1)
    await _activate(game, a.id, rites)
    assert game.get_pending_choice() is None
    assert token.zone == ZoneType.GRAVEYARD and big.zone == ZoneType.BATTLEFIELD


# ---------------------------------------------------------------------------
# Loyalty counted once and offered once
# ---------------------------------------------------------------------------


def _walker(game, owner_id, card_def, loyalty=6):
    _main(game, owner_id)
    obj = _card(game, owner_id, card_def)
    obj.state.counters["loyalty"] = loyalty
    return obj


def _loyalty_offers(game, player_id, walker):
    return {la.description.split(": ", 1)[1].split(":")[0].replace("−", "-"): la.ability_id
            for la in game.priority_system.get_legal_actions(player_id)
            if la.source_id == walker.id and (la.ability_id or "").startswith("loyalty:")}


async def _use(game, player_id, walker, ability_id):
    from src.engine.priority import ActionType, PlayerAction

    await game.priority_system._execute_action(PlayerAction(
        type=ActionType.ACTIVATE_ABILITY, player_id=player_id, source_id=walker.id, ability_id=ability_id))


async def test_a_text_plus_two_adds_two_loyalty():
    """Ugin, Eye of the Storms' text, on a definition built here (MTG-6 wires
    the real card's registered abilities this wave)."""
    from src.engine.game import make_planeswalker

    ugin = make_planeswalker(
        name="Ugin, Eye of the Storms", mana_cost="{7}", colors=set(), loyalty=7,
        text="+2: You gain 3 life and draw a card.\n0: Add {C}{C}{C}.\n"
             "−11: Search your library for any number of colorless nonland cards, exile them, then shuffle.")
    game, a, b = _game()
    walker = _walker(game, a.id, ugin)
    await _use(game, a.id, walker, _loyalty_offers(game, a.id, walker)["+2"])
    assert walker.state.counters["loyalty"] == 8


async def test_a_text_minus_three_takes_three_with_or_without_the_planeswalker_workaround():
    from src.engine.game import make_planeswalker
    from src.engine.planeswalker import make_planeswalker_setup

    walker_def = make_planeswalker(
        name="Test Walker", mana_cost="{3}", colors=set(), loyalty=6,
        text="+1: You gain 1 life.\n−3: You gain 3 life.",
        setup_interceptors=lambda obj, state: make_planeswalker_setup(obj, 6))
    for keep_workaround in (True, False):
        game, a, b = _game()
        walker = _walker(game, a.id, walker_def)
        if not keep_workaround:
            for iid, interceptor in list(game.state.interceptors.items()):
                if getattr(interceptor.filter, "__name__", "") == "_suppress_double_decrement_filter":
                    del game.state.interceptors[iid]
        await _use(game, a.id, walker, _loyalty_offers(game, a.id, walker)["-3"])
        assert walker.state.counters["loyalty"] == 3, f"workaround kept: {keep_workaround}"


async def test_ral_is_offered_its_registered_loyalty_abilities_only():
    from src.cards.bloomburrow import BLOOMBURROW_CARDS
    from src.engine.priority import ActionType, PlayerAction

    game, a, b = _game()
    ral = _walker(game, a.id, BLOOMBURROW_CARDS["Ral, Crackling Wit"])
    offered = sorted(la.ability_id for la in game.priority_system.get_legal_actions(a.id) if la.source_id == ral.id)
    assert offered == ["activated:0", "activated:1"]

    asked = []

    async def crafted_then_pass(pid, legal):
        asked.append(game.priority_system.human_action_result)
        if len(asked) == 1:
            return PlayerAction(type=ActionType.ACTIVATE_ABILITY, player_id=pid,
                                source_id=ral.id, ability_id="loyalty:0:1")
        return PlayerAction(type=ActionType.PASS, player_id=pid)
    game.set_human_action_handler(crafted_then_pass)
    await game.priority_system.run_priority_loop()
    assert asked[1] == (False, "Ral, Crackling Wit's ability can't be activated now")
    assert ral.state.counters["loyalty"] == 6


# ---------------------------------------------------------------------------
# Indestructible
# ---------------------------------------------------------------------------


async def _deal(game, source, target, amount):
    from src.engine.types import Event, EventType

    game.emit(Event(type=EventType.DAMAGE, payload={"target": target.id, "amount": amount, "source": source.id},
                    source=source.id, controller=source.controller))
    await game.priority_system._check_state_based_actions()


async def test_an_indestructible_2_2_dealt_2_damage_stays():
    game, a, b = _game()
    shield = _creature(game, a.id, "Shielded", 2, 2, "indestructible")
    shooter = _creature(game, b.id, "Shooter", 2, 2)
    await _deal(game, shooter, shield, 2)
    assert shield.zone == ZoneType.BATTLEFIELD


async def test_an_indestructible_2_2_dealt_1_by_deathtouch_stays():
    game, a, b = _game()
    shield = _creature(game, a.id, "Shielded", 2, 2, "indestructible")
    stinger = _creature(game, b.id, "Stinger", 1, 1, "deathtouch")
    await _deal(game, stinger, shield, 1)
    assert shield.zone == ZoneType.BATTLEFIELD


async def test_an_indestructible_2_2_given_minus_2_minus_2_dies():
    game, a, b = _game()
    shield = _creature(game, a.id, "Shielded", 2, 2, "indestructible")
    shield.state.counters["-1/-1"] = 2
    await game.priority_system._check_state_based_actions()
    assert shield.zone == ZoneType.GRAVEYARD


async def test_a_2_2_without_indestructible_dealt_2_damage_dies():
    game, a, b = _game()
    bear = _creature(game, a.id, "Bear", 2, 2)
    shooter = _creature(game, b.id, "Shooter", 2, 2)
    await _deal(game, shooter, bear, 2)
    assert bear.zone == ZoneType.GRAVEYARD
